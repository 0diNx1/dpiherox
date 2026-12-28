\set ON_ERROR_STOP 1
update profiles set suspended_until=null;
set role authenticated; set test.uid='00000000-0000-0000-0000-00000000000a';
select send_message('00000000-0000-0000-0000-00000000000b','hello');
select ping();
select ok('online list', count(*)=1) from online_members();
select denied('insert into messages(sender_id,recipient_id,body) values(auth.uid(),auth.uid(),''x'')');
set test.uid='00000000-0000-0000-0000-00000000000b';
select report_message(id,'spam message') from messages;
insert into blocks values(auth.uid(),'00000000-0000-0000-0000-00000000000a');
set test.uid='00000000-0000-0000-0000-00000000000a';
select denied('select send_message(''00000000-0000-0000-0000-00000000000b'',''again'')');
set role anon; set test.uid='';
select denied('select * from messages');
select denied('select * from online_members()');
reset role;
