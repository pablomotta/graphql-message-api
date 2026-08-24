import 'dotenv/config';
import express from 'express';
import { createHandler } from 'graphql-http/lib/use/express';
import { ruruHTML } from 'ruru/server';
import { schema } from './Schema';
import cors from 'cors';

const PORT = process.env.PORT || 5005;

const main = async () => {
	const app = express();
	app.use(cors());

	app.all('/graphql', createHandler({ schema }));

	// Interactive explorer, served at the root.
	app.get('/', (_req, res) => {
		res.type('html');
		res.end(ruruHTML({ endpoint: '/graphql' }));
	});

	app.listen(PORT, () => {
		console.log(`Server started on port ${PORT} 🚀🌎`);
	});
};

main().catch((error) => {
	console.log(error);
});
