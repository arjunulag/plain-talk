// Turn AI Gateway failures into something the UI can show.
export function aiError(err: unknown, where: string) {
  const msg = err instanceof Error ? err.message : String(err);
  console.error(`[${where}]`, msg);

  let friendly = "The AI patient didn't respond. Try sending that again.";
  let status = 502;
  if (/add a credit card/i.test(msg)) {
    friendly = "This deployment isn't hooked up to AI credits yet. (Owner: add a card in Vercel → AI Gateway.)";
    status = 503;
  } else if (/credit|budget|quota|insufficient/i.test(msg)) {
    friendly = "The demo is out of AI credits for now. Sorry! You can run it yourself with your own key (see the README).";
    status = 503;
  } else if (/auth|api key|unauthor|oidc|401|403/i.test(msg)) {
    friendly = "The server isn't connected to an AI provider. If you're running this locally, check the README setup.";
    status = 503;
  } else if (/rate|429/i.test(msg)) {
    friendly = "Too many requests right now. Wait a few seconds and try again.";
    status = 429;
  }
  return Response.json({ error: friendly }, { status });
}
