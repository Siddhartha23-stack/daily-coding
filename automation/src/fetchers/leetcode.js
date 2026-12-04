const axios = require('axios');

class LeetCodeFetcher {
  constructor() {
    this.graphqlURL = 'https://leetcode.com/graphql';
    this.headers = {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (compatible; DailyCodingAutomation/1.0)'
    };
  }

  async graphql(query, variables = {}, operationName) {
    const response = await axios.post(this.graphqlURL, {
      query,
      variables,
      operationName
    }, {
      headers: this.headers,
      timeout: 30000
    });

    if (response.data.errors && response.data.errors.length) {
      throw new Error(response.data.errors.map(error => error.message).join('; '));
    }
    return response.data.data;
  }

  async getDailyProblem() {
    const query = `
      query questionOfToday {
        activeDailyCodingChallengeQuestion {
          date
          link
          question {
            questionId
            questionFrontendId
            title
            titleSlug
            difficulty
            content
            topicTags { name }
          }
        }
      }
    `;

    try {
      const data = await this.graphql(query, {}, 'questionOfToday');
      const daily = data.activeDailyCodingChallengeQuestion;
      if (!daily || !daily.question) throw new Error('LeetCode returned no active daily challenge.');
      return this.normalizeQuestion(daily.question, daily.date, daily.link);
    } catch (error) {
      console.error('Error fetching LeetCode daily problem:', error.message);
      throw error;
    }
  }

  async getRandomUnseenProblem(seenIds, maxPageAttempts = 20) {
    const listQuery = `
      query problemsetQuestionList($categorySlug: String, $limit: Int, $skip: Int, $filters: QuestionListFilterInput) {
        problemsetQuestionList: questionList(
          categorySlug: $categorySlug,
          limit: $limit,
          skip: $skip,
          filters: $filters
        ) {
          total: totalNum
          questions: data {
            questionFrontendId
            isPaidOnly
            title
            titleSlug
            difficulty
            topicTags { name }
          }
        }
      }
    `;

    const listData = await this.graphql(listQuery, {
      categorySlug: '',
      limit: 50,
      skip: 0,
      filters: {}
    }, 'problemsetQuestionList');

    const total = listData.problemsetQuestionList.total;
    const pageSize = 50;
    const pageCount = Math.ceil(total / pageSize);
    if (!pageCount) throw new Error('LeetCode returned an empty problem list.');

    const triedPages = new Set();
    const attempts = Math.min(maxPageAttempts, pageCount);

    for (let attempt = 0; attempt < attempts; attempt++) {
      let page;
      do {
        page = Math.floor(Math.random() * pageCount);
      } while (triedPages.has(page) && triedPages.size < pageCount);
      triedPages.add(page);

      const pageData = await this.graphql(listQuery, {
        categorySlug: '',
        limit: pageSize,
        skip: page * pageSize,
        filters: {}
      }, 'problemsetQuestionList');

      const candidates = (pageData.problemsetQuestionList.questions || [])
        .filter(question =>
          !question.isPaidOnly &&
          question.titleSlug &&
          !seenIds.has(String(question.questionFrontendId))
        );

      if (!candidates.length) continue;

      // Shuffle this page so repeated manual runs do not always choose its first item.
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
      }

      for (const candidate of candidates) {
        try {
          const detail = await this.getProblemBySlug(candidate.titleSlug);
          if (!detail || !detail.content || seenIds.has(String(detail.questionFrontendId))) continue;
          return this.normalizeQuestion(detail, new Date().toISOString().slice(0, 10));
        } catch (error) {
          console.warn('Skipping problem ' + candidate.titleSlug + ': ' + error.message);
        }
      }
    }

    throw new Error(
      'Could not find an unseen free LeetCode problem after checking ' +
      attempts + ' random problem-list pages. Run manually again to try another sample.'
    );
  }

  async getProblemBySlug(titleSlug) {
    const query = `
      query questionData($titleSlug: String!) {
        question(titleSlug: $titleSlug) {
          questionId
          questionFrontendId
          title
          titleSlug
          difficulty
          content
          topicTags { name }
          isPaidOnly
        }
      }
    `;
    const data = await this.graphql(query, { titleSlug }, 'questionData');
    if (!data.question || data.question.isPaidOnly) {
      throw new Error('Problem is unavailable or premium-only.');
    }
    return data.question;
  }

  normalizeQuestion(question, date, link) {
    return {
      platform: 'leetcode',
      date,
      id: question.questionFrontendId || question.questionId,
      title: question.title,
      slug: question.titleSlug,
      difficulty: question.difficulty,
      url: 'https://leetcode.com/problems/' + question.titleSlug + '/',
      tags: (question.topicTags || []).map(tag => tag.name),
      description: question.content
    };
  }
}

module.exports = LeetCodeFetcher;
