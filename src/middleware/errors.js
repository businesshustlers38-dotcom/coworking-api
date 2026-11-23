function notFound(req, res) {
  res.status(404).json({ error: 'Hittades inte' });
}

function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });       // t.ex. fel 'type'
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Ogiltigt id' });     // t.ex. /rooms/abc
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Ogiltig JSON' });    // trasig body
  }
  console.error(err);
  res.status(500).json({ error: 'Internt serverfel' });
}

export { notFound, errorHandler };