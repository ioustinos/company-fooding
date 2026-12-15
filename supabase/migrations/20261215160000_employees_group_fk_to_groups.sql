-- CF-122: connect an employee to a group.
-- Two group tables exist. The app (cf-groups, migration 17) uses `groups`. But the foreign keys
-- employees.group_id and benefit_assignments.group_id still point to the old, unused
-- `employee_groups` (migration 11; 0 rows). So no group_id from the app could ever be saved.
-- Both group_id columns hold 0 rows on 2026-12-15, so there is no data to move.
-- Re-point both keys to `groups`, with the same ON DELETE rules as before.

alter table public.employees
  drop constraint if exists employees_group_id_fkey,
  add constraint employees_group_id_fkey
    foreign key (group_id) references public.groups(id) on delete set null;

alter table public.benefit_assignments
  drop constraint if exists benefit_assignments_group_id_fkey,
  add constraint benefit_assignments_group_id_fkey
    foreign key (group_id) references public.groups(id) on delete cascade;
