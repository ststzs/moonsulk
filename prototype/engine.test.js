const t=require('node:test'),a=require('node:assert'),M=require('./engine.js');
t('known new and full moons',()=>{ // 2024: new 8 Apr (eclipse), full 25 Mar (eclipse); 2017 new 21 Aug
  a.equal(M.sky('2024-04-08').phase,'New moon');a.equal(M.sky('2017-08-21').phase,'New moon');
  a.equal(M.sky('2024-03-25').phase,'Full moon');a.ok(M.sky('2024-03-25').lit>=99)});
t('sun signs',()=>{a.equal(M.sunSign('2000-01-01'),'Capricorn');a.equal(M.sunSign('1998-11-05'),'Scorpio');a.equal(M.sunSign('2001-04-02'),'Aries')});
t('mercury retrograde, April 2024 (1-25)',()=>{a.ok(M.sky('2024-04-12').retro);a.ok(!M.sky('2024-05-15').retro);a.ok(!M.sky('2024-03-15').retro)});
t('steady cycles give a narrow range',()=>{const c=M.cycle(['2024-01-01','2024-01-29','2024-02-26','2024-03-25','2024-04-22'],'2024-05-01');
  a.equal(c.length,28);a.equal(c.spread,1);a.equal(c.day,10);a.equal(c.from,'2024-05-19');a.equal(c.to,'2024-05-21')});
t('irregular cycles widen it',()=>{const c=M.cycle(['2024-01-01','2024-02-12','2024-03-11','2024-04-20'],'2024-04-25');a.ok(c.spread>=10)});
t('six-week cycle is not forced to 28',()=>a.equal(M.cycle(['2024-01-01','2024-02-12','2024-03-25'],'2024-03-30').length,42));
t('late is counted after the range ends',()=>a.equal(M.cycle(['2024-01-01'],'2024-02-05').late,3));
t('no data, one entry',()=>{a.equal(M.cycle([],'2024-01-01'),null);a.equal(M.cycle(['2024-01-01'],'2024-01-01',30).length,30)});
t('a future day repeats the usual cycle',()=>{const s=['2024-01-01','2024-01-29','2024-02-26'],d=M.day(s,'2024-03-27','2024-03-10');
  a.equal(d.when,'future');a.equal(d.day,3);a.ok(!M.day(s,'2024-03-15','2024-03-10').likely);a.ok(M.day(s,'2024-03-25','2024-03-10').likely)});
t('a past day counts down to the start that really came',()=>{const d=M.day(['2024-01-01','2024-02-05'],'2024-02-02','2024-02-20');a.equal(d.toNext,3);a.equal(d.when,'past')});
t('when late, the forecast starts tomorrow',()=>{const s=['2024-01-01'];a.ok(M.day(s,'2024-02-20','2024-02-10').day<=10)});
t('tags from the week before a period are counted per cycle',()=>{const l=m=>({mood:m,sym:[]});
  a.deepEqual(M.before(['2024-01-01','2024-01-29','2024-02-26'],{'2024-01-27':l(['Weepy']),'2024-02-24':l(['Weepy','Flat']),'2024-02-10':l(['Calm'])}),[['Weepy',[true,true]],['Flat',[false,true]]])});
