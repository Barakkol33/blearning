---
source: blearning/openu-cs/databases/11-sql-examples/_index.md
---
create table if not exists supplies (

sid int primary key,

sname varchar(50),

category varchar(50),

quantity int,

location varchar(50),

area varchar(50));

create table if not exists request (

rid int unique,

id int,

sid int,

quantity int,

priority varchar(50),

status varchar(50),

rdate date,

foreign key (id) references shelter (id),

foreign key (sid) references supplies (sid),

primary key (rid, id));

insert into supplies values (1, 'mineral water', 'food', 95, 'tel aviv warehouse', 'central');

create or replace function trigf1() returns trigger as \$\$

begin

if ('done' in (select request.status

from request

where request.rid = new.rid and request.id = new.id)) then

begin

raise exception 'request already satisfied';

End;

Create function trigf1() returns trigger as \$\$

Declare tot int;

Begin

If ((new.rid, new.id) in (select rid, id From request Where status='done')) then

Begin

;'הבקשה כבר סופקה' notice Raise

Return null;

End;

End if;

Select sum(quantity) From distribution into tot Where rid=new.rid and id=new.id ;

if (tot is null) then

tot=new.quantity;

else tot=tot+new.quantity;

end if;

If (tot\>=all (select quantity From request Where rid=new.rid and id=new.id)) then

Update request Set status='done' Where rid=new.rid and i

end if;

End if;

Return new;

End;

\$\$ language plpgsql;

create trigger check_distribution

before insert on distribution

for each row

execute procedure trigf1();

– Find shelter that can hold more than 200 people.

select \* from shelter where capacity \> 200;

– Find volunteers that distributed clothing

select distinct volunteer.vname

from volunteer

join distribution on volunteer.vid = distribution.vid

join request on request.rid = distribution.rid and request.id = distribution.id

join supplies on supplies.sid = request.sid

where supplies.category = 'clothing';

– Find volunteers that distributed to over 50 shelters

select distinct volunteer.vname, volunteer.vid

from volunteer

join distribution on volunteer.vid = distribution.vid

join shelter on distribution.id = shelter.id

group by (volunteer.vid)

having count(distinct shelter.id) \> 50;

– Find shelters that have at least twitce as high as the average capacity of all shelters

select shelter.id, shelter.name, shelter.contact

from shelter

where shelter.occupancy \> (

select (avg(shelter.capacity) / 2)

from shelter

);

– Find volunteers that never distributed to shelters that requested supplies in a higher quantity then the average quantity for that supply

select volunteer.vid, volunteer.vname

from volunteer

where volunteer.vid not in

(select volunteer.vid

from request

join distribution on request.rid = distribution.rid and request.id = distribution.id

join volunteer on distribution.vid = volunteer.vid

group by request.sid, volunteer.vid

having sum(distribution.quantity) \> (sum(request.quantity) / count(request.quantity)));

– From the volunteers that are skilled in organizing find the volunteer that distributed the most supplies

select v1.vid, v1.vname, sum(d1.quantity)

from volunteer as v1

join distribution as d1 on d1.vid=v1.vid

group by (v1.vid)

having v1.skill = 'organizing' and sum(d1.quantity) \>=all(

select sum(d2.quantity)

from volunteer as v2

join distribution as d2 on d2.vid=v2.vid

group by (v2.vid)

having v2.skill = 'organizing');

– From the shelters that never requested lower than 50 blankets, find the shelter that requested the most water.

select shelter.id, shelter.name, shelter.address

from request

join supplies on request.sid = supplies.sid

join shelter on request.id = shelter.id

group by (shelter.id, supplies.sname)

having

shelter.id not in (

select request.id

from request

join supplies on request.sid = supplies.sid

where request.quantity \< 50 and sname = 'winter blanket'

)

and

supplies.sname = 'mineral water'

and

sum(request.quantity) \>= all(

select sum(request.quantity)

from request

join supplies on request.sid = supplies.sid

group by (request.id, supplies.sname)

having supplies.sname = 'mineral water'

);
