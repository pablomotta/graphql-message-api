import { GraphQLString } from 'graphql';
import { IData, data } from '../data';
import { MessageType } from '../TypeDefs/Messages';
import {
	parseMention,
	parseEmoticon,
	parseUrl,
	getPageTitle,
} from '../../utils';

export const PARSE_MESSAGE = {
	type: MessageType,
	args: {
		message: { type: GraphQLString },
	},
	async resolve(_: unknown, args: { message: string }): Promise<IData> {
		const { message } = args;

		const mentions = parseMention(message);
		const emoticons = parseEmoticon(message);
		const urls = parseUrl(message);

		// Each URL is resolved to its page title; a failure on one link must
		// not fail the whole message, so unreachable URLs keep a null title.
		const links = urls
			? await Promise.all(
					urls.map(async (url) => {
						try {
							return await getPageTitle(url);
						} catch {
							return { url, title: null };
						}
					})
			  )
			: undefined;

		const parsed: IData = {
			id: data.length + 1,
			message,
			...(mentions && { mentions }),
			...(emoticons && { emoticons }),
			...(links && { links }),
		};

		data.push(parsed);

		return parsed;
	},
};
