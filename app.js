const menu = document.querySelector('.menu');
document.addEventListener('click', event => {
  if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
const buyer = document.querySelector('#buyerLine');
if (buyer) {
  const agent = document.querySelector('#sarahLine');
  const examples = [
    [buyer.textContent,agent.textContent],
    ['“I work from home. Is the road busy?”','“I can’t tell from the listing. I’ll ask the agent to check daytime noise.”'],
    ['“We need a lift. This one has stairs.”','“Would you like the team to look for similar homes with a lift?”']
  ];
  let slide = 0;
  function showExample(step) {
    slide = (slide + step + examples.length) % examples.length;
    [buyer.textContent,agent.textContent] = examples[slide];
    document.querySelector('#counter').textContent = (slide+1)+' / '+examples.length;
  }
  document.querySelector('#prev').onclick = () => showExample(-1);
  document.querySelector('#next').onclick = () => showExample(1);
}
