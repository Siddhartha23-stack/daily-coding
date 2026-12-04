const axios = require('axios');

class LeetCodeFetcher {
  constructor() {
    this.graphqlURL = 'https://leetcode.com/graphql';
  }

  async getDailyProblem() {
    const query = `
      query questionOfToday {
        activeDailyCodingChallengeQuestion {
          date
          userStatus
          link
          question {
            questionId
            title
            titleSlug
            difficulty
            content
            topicTags {
              name
            }
          }
        }
      }
    `;

    try {
      const response = await axios.post(this.graphqlURL, {
        query,
        variables: {},
      }, {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        },
      });

      const data = response.data.data.activeDailyCodingChallengeQuestion;
      const q = data.question;

      return {
        platform: 'leetcode',
        date: data.date,
        id: q.questionId,
        title: q.title,
        slug: q.titleSlug,
        difficulty: q.difficulty,
        url: `https://leetcode.com${data.link}`,
        tags: q.topicTags.map(t => t.name),
        description: q.content,
      };
    } catch (error) {
      console.error('Error fetching LeetCode daily problem:', error.message);
      return null;
    }
  }
}

module.exports = LeetCodeFetcher;
