import Express from 'express';

const app = Express();

app.get('/', (req, res) => {
  res.send('Professor Synapse API is running');
});

const PORT = process.env.EXPRESS_PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});