/**
 * Not for children to type. This is a second check on the word list, and stops
 * random letters from spelling something unsuitable.
 */
const BLOCKED = `
anal anus arse ass bastard bitch boob bum butt cock coon crap cum cunt damn
dick dyke fag fck fuc fuk gook hell homo jap jizz kkk knob kys milf nazi nig
nude paki pee penis piss poo porn pube puss rape sex shag shit shyt slag slut
spic suk tit turd twat vag wank whore wtf
beer dead die drug dumb fat gun hate kill stupid ugly vape vodka
`
	.trim()
	.split(/\s+/);

/** For real words, where "class" is fine although it holds a blocked one. */
export function isBlockedWord(word: string) {
	return BLOCKED.includes(word) || BLOCKED.includes(word.replace(/s$/, ""));
}

/** For random letters, where any blocked run of letters is too many. */
export function hasBlockedLetters(letters: string) {
	return BLOCKED.some((blocked) => letters.includes(blocked));
}
