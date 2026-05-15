create table sentiment_analyses (
  id uuid primary key default gen_random_uuid(),
  input_text text not null,
  sentiment text not null check (sentiment in ('positive', 'negative', 'neutral')),
  sentiment_label text not null check (sentiment_label in ('긍정', '부정', '중립')),
  confidence integer not null check (confidence >= 0 and confidence <= 100),
  reason text not null,
  created_at timestamptz not null default now()
);

create index sentiment_analyses_created_at_idx on sentiment_analyses (created_at desc);
create index sentiment_analyses_sentiment_idx on sentiment_analyses (sentiment);
