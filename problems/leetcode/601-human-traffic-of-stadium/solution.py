import pandas as pd

def human_traffic(stadium: pd.DataFrame) -> pd.DataFrame:
    df = stadium[stadium['people'] >= 100].copy()
    df['rn'] = range(len(df))
    df['group'] = df['id'] - df['rn']
    valid_groups = df.groupby('group').filter(lambda x: len(x) >= 3)
    return valid_groups[['id', 'visit_date', 'people']].sort_values(by='visit_date')