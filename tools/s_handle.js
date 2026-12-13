function tracked(body, status, contentType, hit, extra) {
  const response = respond(body, status, contentType);
  if (extra) {
    for (const name of Object.keys(extra)) response.headers.set(name, extra[name]);
  }
  return {
    response,
    hit: { ...hit, bytes: utf8Size(body) }
  };
}
function attachment(name) {
  return { "content-disposition": 'attachment; filename="' + name + '"' };
}
