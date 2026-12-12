begin;

alter table public.practice_attempts
  drop constraint practice_attempts_versioned_answers_check,
  add constraint practice_attempts_versioned_answers_check check (
    case when jsonb_typeof(answers) = 'array'
      then (version = 1 and jsonb_array_length(answers) = 12)
        or (version = 2 and jsonb_array_length(answers) = 16)
        or (version = 3 and jsonb_array_length(answers) = 40)
      else false end
  );

commit;
