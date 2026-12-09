begin;

update public.temples
set name = 'HKM Mumbai'
where id = 'f0d11e67-cdef-5462-9a93-36a410360717'
  and name = 'Hare Krishna Movement - Mumbai';

update public.temples
set name = 'HKM Ahmedabad'
where id = '0cff3ef7-ad61-5047-a70e-68116df54620'
  and name = 'Hare Krishna Mandir - Ahmedabad';

commit;
