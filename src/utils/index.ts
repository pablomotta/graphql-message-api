import getMetaData from 'metadata-scraper';

/**
 * @param url
 * @returns site title metadata
 */
export const getPageTitle = async (url: string) => {
	const data = await getMetaData(url);
	return { url: data.url, title: data.title };
};

export const parseEmoticon = (string: string) => {
	if (!string) {
		return null;
	}
	const emoticons = string.match(/\(.*?\)/g);
	if (!emoticons) {
		return null;
	}
	// Emoticons are (word) up to 15 characters; anything longer is ordinary
	// parenthesised prose and is dropped rather than kept as an empty slot.
	return emoticons
		.map((item) => item.replace(/[()]/g, ''))
		.filter((emoticon) => emoticon.length < 15);
};

export const parseMention = (string: string | undefined) => {
	if (string) {
		const matches = string.match(/@[0-9a-z](\.?[0-9a-z])*/g);
		const mentions =
			matches &&
			matches.map((item) => {
				const mention = item.replace(/@/g, '');
				return mention;
			});
		return mentions;
	}
};

export const parseUrl = (string: string | undefined) => {
	const matches = string?.match(
		/(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,})/gi
	);
	return matches;
};
