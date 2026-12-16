const verificationHtml = "<!doctype html>\n<html><head><meta charset=\"utf-8\"><title>Business profile verification</title></head><body>openai-business-profile-claim-html-file-v1:21d46698ebf9e43f937608212f332e7a926af15f0453d5986c101c6b3fb370d9:O7lv16oTd7e3xp_r_U8TANWdxi31xUCaMZOS1XahEQk</body></html>\n";

export function onRequest({ request }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, {status: 405, headers: {Allow: 'GET, HEAD'}});
  return new Response(request.method === 'HEAD' ? null : verificationHtml, {status: 200, headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}});
}
