const test = require('node:test');
const assert = require('node:assert/strict');
const {torontoWeekday, eventsForDay} = require('../assets/sleep');
test('daily selector follows Toronto calendar around midnight and DST', () => {
  assert.equal(torontoWeekday(new Date('2026-11-17T02:00:00Z')), 1);
  assert.equal(torontoWeekday(new Date('2026-11-17T05:00:00Z')), 2);
  assert.equal(torontoWeekday(new Date('2026-07-06T03:30:00Z')), 0);
});
test('weekday selection combines daily events with only the selected weekly activities', () => {
  const daily = {title:'Daily'}, shop = {title:'Shop',days:[6]}, prep = {title:'Prep',days:[0,3]}, exercise = {title:'Exercise',days:[1,2,4,5]};
  const events = [daily,shop,prep,exercise];
  assert.deepEqual(eventsForDay(events,6),[daily,shop]);
  assert.deepEqual(eventsForDay(events,3),[daily,prep]);
  assert.deepEqual(eventsForDay(events,1),[daily,exercise]);
  assert.equal(events.length,4);
});

test('only training days add two Bubly cans after the workout, without changing the private events', () => {
  const {scheduleForDay} = require('../assets/sleep');
  const {postWorkoutDrink} = require('../assets/meal-plans');
  const plan = require('../_data/meal_plans.json').plans.find(p=>p.id==='plan-2');
  const {beverageShopping} = require('../_data/meal_plan_content/plan-2/provenance.json');
  const meals = require('node:fs').readFileSync('_includes/meal-plans/plan-2/diet-schedule.html','utf8');
  const mealCans = (meals.match(/data-extra-drink-zh="Bubly 1罐/g) || []).length;
  assert.equal(mealCans,12);
  const events = [
    {title:{zh:'力量训练',en:'Strength'},days:[1,2,4,5]},
    {title:{zh:'有氧训练',en:'Cardio'},days:[0,6]},
    {title:{zh:'晚餐',en:'Dinner'}}
  ];
  let cans=0;
  for(let day=0;day<7;day++) {
    const drink=postWorkoutDrink(plan,day);
    const schedule=scheduleForDay(events,day,drink);
    if(day===3) {
      assert.deepEqual(schedule,[events[2]]);
      continue;
    }
    assert.equal(schedule.length,3);
    assert.equal(schedule[1].time,'运动后');
    assert.equal(schedule[1].title.en,'2 cans of Bubly (355 mL each)');
    assert.equal(schedule[1].title.kcal,0);
    assert.equal(schedule[2],events[2]);
    cans+=plan.postWorkoutDrink.cans;
  }
  assert.equal(cans+mealCans,beverageShopping.bublyCans);
  assert.equal(events.length,3);
});
