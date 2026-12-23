(() => {
  const endpoint = document.querySelector('meta[name="ask-diopong-endpoint"]')?.content;
  if (!endpoint || typeof HTMLDialogElement === 'undefined') return;

  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'ask-diopong-launcher';
  launcher.textContent = 'Ask Diopong';
  launcher.setAttribute('aria-haspopup', 'dialog');

  const dialog = document.createElement('dialog');
  dialog.className = 'ask-diopong';
  dialog.setAttribute('aria-labelledby', 'ask-diopong-title');
  dialog.innerHTML = `
    <header class="ask-diopong-header">
      <img src="/school-crest.png" alt="" width="42" height="42">
      <h2 id="ask-diopong-title">Ask Diopong</h2>
      <button type="button" data-clear>Clear chat</button>
      <button type="button" data-close aria-label="Close chat">Close</button>
    </header>
    <div class="ask-diopong-thread" role="log" aria-label="Conversation"></div>
    <div class="ask-diopong-prompts" aria-label="Suggested questions">
      <button type="button">What are the school hours?</button>
      <button type="button">How do I contact the school?</button>
      <button type="button">Explain fractions with an example.</button>
    </div>
    <div class="ask-diopong-composer">
      <p id="ask-diopong-privacy">AI can make mistakes. Keep names and personal details out of the chat.</p>
      <p class="ask-diopong-input">
        <label for="ask-diopong-question">Your question</label>
        <input id="ask-diopong-question" maxlength="600" aria-describedby="ask-diopong-privacy" />
        <button type="button" data-send>Send</button>
      </p>
      <div class="ask-diopong-links">
        <a href="/contact/">School contact</a>
        <a href="/notices/">Notices</a>
        <a href="/learning/">Learning Hub</a>
      </div>
    </div>`;
  document.body.append(launcher, dialog);

  const thread = dialog.querySelector('.ask-diopong-thread');
  const prompts = dialog.querySelector('.ask-diopong-prompts');
  const input = dialog.querySelector('input');
  const sendButton = dialog.querySelector('[data-send]');
  const messages = [];
  let pending;

  function bubble(text, role) {
    const message = document.createElement('p');
    message.className = 'ask-diopong-message ' + role;
    message.textContent = text;
    thread.append(message);
    thread.scrollTop = thread.scrollHeight;
    return message;
  }

  function reset() {
    pending?.abort();
    pending = undefined;
    sendButton.disabled = false;
    messages.length = 0;
    thread.replaceChildren();
    prompts.hidden = false;
    bubble('Dumelang! Ask about Diopong Primary School or get help with a practice question.', 'assistant');
  }

  async function send(question) {
    const content = question.trim();
    if (!content || pending) return;
    prompts.hidden = true;
    input.value = '';
    bubble(content, 'user');
    const waiting = bubble('Thinking…', 'assistant');
    const userMessage = { role: 'user', content };
    const controller = new AbortController();
    pending = controller;
    sendButton.disabled = true;
    try {
      const result = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages.slice(-6), userMessage] }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(40000)]),
      });
      const data = await result.json();
      if (controller.signal.aborted) return;
      if (!result.ok || typeof data.reply !== 'string') {
        waiting.textContent = data.error || 'The assistant is unavailable. Please try again.';
        return;
      }
      waiting.textContent = data.reply;
      if (data.reset) {
        messages.length = 0;
      } else {
        messages.push(userMessage, { role: 'assistant', content: data.reply });
        if (messages.length > 6) messages.splice(0, 2);
      }
    } catch {
      if (!controller.signal.aborted) waiting.textContent = 'The assistant is unavailable. Please try again.';
    } finally {
      if (pending === controller) {
        pending = undefined;
        sendButton.disabled = false;
        thread.scrollTop = thread.scrollHeight;
      }
    }
  }

  reset();
  launcher.addEventListener('click', () => {
    dialog.showModal();
    dialog.querySelector('[data-close]').focus();
  });
  dialog.addEventListener('close', () => launcher.focus());
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-clear]').addEventListener('click', reset);
  sendButton.addEventListener('click', () => send(input.value));
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) send(input.value);
  });
  for (const button of prompts.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      input.focus();
      send(button.textContent);
    });
  }
})();
