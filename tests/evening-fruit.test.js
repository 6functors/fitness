const test=require('node:test');
const assert=require('node:assert/strict');
const data=require('../_data/meal_plan_content/plan-2/nutrition.json').meals;
const basis=require('../_data/meal_plan_content/plan-2/ala_basis.json');
test('22:00 snacks contain only fruit and exclude Sparkling Ice minerals',()=>{
 const totals={fruit:{kcal:387,protein:13.7,fat:6.1,saturatedFat:.9,carbs:84,fibre:22.1,sugar:42.1,sodium:244,calcium:515,iron:7,potassium:1262},kiwi:{kcal:312,protein:13.2,fat:6.1,saturatedFat:.7,carbs:66.5,fibre:22.9,sugar:23.2,sodium:227,calcium:498,iron:6.6,potassium:864}};
 for(const prefix of ['fruit','kiwi']){
  const breakfast=data[prefix+'_breakfast'],snack=data[prefix+'_snack'];
  assert.equal(snack.time,'22:00');assert.equal(snack.kind,'snack');
  assert.deepEqual(breakfast.foodItems.map(f=>f.emoji),['🥣','🥛','🥄','💊']);
  assert.deepEqual(snack.foodItems.map(f=>f.emoji),prefix==='fruit'?['🍓']:['🥝','🫐','🍑']);
  assert.equal(snack.foodZh,snack.foodItems.map(f=>f.zh).join('，'));
  assert.equal(snack.foodEn,snack.foodItems.map(f=>f.en).join(', '));
  for(const [key,total] of Object.entries(totals[prefix]))assert.ok(Math.abs(+breakfast[key]+ +snack[key]-total)<1e-8,key);
  assert.deepEqual(basis.recipes[prefix+'_breakfast'],{soy:1,cereal:1});
  assert.equal(basis.weeklyCounts[prefix+'_snack'],prefix==='fruit'?3:4);
 }
});

test('four late-week snacks use the exact weekly fruit purchases',()=>{
 const count=basis.weeklyCounts.kiwi_snack;
 const {kiwi,blueberries,peaches}=basis.recipes.kiwi_snack;
 assert.deepEqual([kiwi*count,blueberries*count,peaches*count],[4,312,1]);
 const shopping=require('node:fs').readFileSync('plans/plan-2/shopping.md','utf8');
 assert.match(shopping,/4 per week, 1 each evening Wed–Sat/);
 assert.match(shopping,/Blueberries · 312 g/);
 assert.match(shopping,/Del Monte In Water Sliced Peaches · 398 mL/);
 assert.doesNotMatch(shopping,/SunGold Kiwi/);
 assert.equal(+data.kiwi_snack.kcal,121);
 assert.match(data.kiwi_snack.foodEn,/¼ can Del Monte Sliced Peaches in Water/);
 assert.match(data.kiwi_snack.foodZh,/水浸黄桃片 ¼罐/);
});

test('identical breakfasts agree across the week',()=>{
 for(const [key,value] of Object.entries(data.fruit_breakfast)){
  if(typeof value==='string'&&Number.isFinite(Number(value))){
   assert.equal(data.kiwi_breakfast[key],value,key);
   assert.ok(Number(value)>=0,key);
  }
 }
});
