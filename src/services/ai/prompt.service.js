function managerQuestion(question, metrics) {
  return [
    {
      role: 'system',
      content: 'Answer manager questions using only the supplied aggregate restaurant metrics. Do not invent facts or claim access to other data. If metrics do not answer the question, say so and identify what is available. Do not reveal personal information.'
    },
    { role: 'user', content: JSON.stringify({ question, metrics }) }
  ];
}

module.exports = { managerQuestion };
