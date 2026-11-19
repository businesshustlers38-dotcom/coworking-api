function notFound(req, res) {
  res.status(404).json({ error: 'Hittades inte' });
}

function errorHandler(err, req, res, next) {
  console.error(err);
  res.status(500).json({ error: 'Internt serverfel' });
}

export { notFound, errorHandler };