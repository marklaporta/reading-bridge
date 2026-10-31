# Sources

> **Licensing.** The app's code is MIT licensed ([LICENSE](LICENSE)); the texts are not covered by it. Each source keeps its own status, listed in the License column below. Public-domain texts are free to use; any CC BY or CC BY-SA text added later must keep its attribution (and share-alike for CC BY-SA).

Every passage in Reading Bridge that comes from an outside text comes from one of
these six books. All six are in the public domain in the United States, and each
link goes to the exact edition on Project Gutenberg.

| Book | Author or editor | Year | License | Edition |
| --- | --- | --- | --- | --- |
| *The Aesop for Children* (pictures by Milo Winter) | Aesop | 1919 | Public domain in the USA | [Project Gutenberg #19994](https://www.gutenberg.org/ebooks/19994) |
| *The Burgess Animal Book for Children* | Thornton W. Burgess | 1920 | Public domain in the USA | [Project Gutenberg #2441](https://www.gutenberg.org/ebooks/2441) |
| *The Burgess Bird Book for Children* | Thornton W. Burgess | 1919 | Public domain in the USA | [Project Gutenberg #3074](https://www.gutenberg.org/ebooks/3074) |
| *Fifty Famous Stories Retold* | James Baldwin | 1896 | Public domain in the USA | [Project Gutenberg #18442](https://www.gutenberg.org/ebooks/18442) |
| *McGuffey's Second Eclectic Reader* (revised edition) | William Holmes McGuffey | 1879 | Public domain in the USA | [Project Gutenberg #14668](https://www.gutenberg.org/ebooks/14668) |
| *McGuffey's Third Eclectic Reader* (revised edition) | William Holmes McGuffey | 1879 | Public domain in the USA | [Project Gutenberg #14766](https://www.gutenberg.org/ebooks/14766) |

Passages are of two kinds:

- **In the author's own words.** 7 Aesop fables and 5 McGuffey lessons are shown as
  written, after passing a grade-level gate on their original wording (Flesch-Kincaid
  4.5 or under, no sentence over 18 words, no archaic words) and a blind review. Only
  light edits are allowed: splitting a long sentence, swapping an old-fashioned word for
  a common one, cutting an aside. Each one lists its edits in an `edits` field next to
  the text, and they are repeated below. Lessons use these first.
- **Retold by Claude.** Everything else is new grade 2 to 3 wording by Claude that
  follows the source's plot (stories) or facts (nonfiction). These are used where the
  original wording is too hard: none of the 10 Aesop fables retold here passes the gate
  in its 1919 wording (grade 4.4 to 7.2, sentences up to 47 words), and none of
  Baldwin's 49 stories does (sentences of 23 to 46 words even after splitting).

Each passage records its source in a `sourceUrl` field, and a test checks that every
one of those links is listed above.

## Fables (levels 7, 8, 10 to 12, and 16)

[src/content/fables.ts](src/content/fables.ts).

### In the 1919 book's own words

| Passage id | Fable in *The Aesop for Children* | Edits |
| --- | --- | --- |
| `ant-dove` | The Ant and the Dove | Two long sentences split; the aside "like a shipwrecked sailor to a broken spar" cut |
| `young-crab` | The Young Crab and His Mother | None (italics not shown) |
| `goatherd-goat` | The Goatherd and the Goat | None |
| `dog-oyster` | The Dog and the Oyster | One long sentence split |
| `gnat-bull` | The Gnat and the Bull | One long sentence split |
| `travelers-sea` | The Travelers and the Sea | "skiff" to "boat"; "savoury" to "tasty" |
| `peacock-crane` | The Peacock and the Crane | Two long sentences split; "vanity" to "pride", "gorgeous" to "beautiful", "glory" to "colors"; "What have you to compare" to "What do you have to compare"; "in freedom" cut |

The moral line at the end of each fable is not shown, since it answers the lesson question.

### Retold by Claude

Each is a five- to eight-sentence retelling of the Aesop fable of the same name,
following the plot and moral of *The Aesop for Children* (1919). The wording is new.

| Passage id | Fable in *The Aesop for Children* | How it was changed |
| --- | --- | --- |
| `lion-mouse` | The Lion and the Mouse | Retold by Claude in grade 2 to 3 wording |
| `crow-pitcher` | The Crow and the Pitcher | Retold by Claude in grade 2 to 3 wording |
| `dog-bone` | The Dog and His Reflection | Retold by Claude in grade 2 to 3 wording |
| `fox-grapes` | The Fox and the Grapes | Retold by Claude in grade 2 to 3 wording |
| `ants-grasshopper` | The Ants and the Grasshopper | Retold by Claude in grade 2 to 3 wording |
| `wind-sun` | The North Wind and the Sun | Retold by Claude in grade 2 to 3 wording |
| `tortoise-hare` | The Hare and the Tortoise | Retold by Claude in grade 2 to 3 wording |
| `boy-wolf` | The Shepherd Boy and the Wolf | Retold by Claude in grade 2 to 3 wording |
| `fox-stork` | The Fox and the Stork | Retold by Claude in grade 2 to 3 wording |
| `golden-goose` | The Goose and the Golden Egg | Retold by Claude; the farmer "gets rid of" the goose instead of killing her |

## Fact passages (levels 6, 9, 13b and 15)

[src/content/nonfiction.ts](src/content/nonfiction.ts). Five-sentence passages
written by Claude. The animal facts follow the matching chapter of *The Burgess
Animal Book for Children* (1920), which teaches them through a story about Peter
Rabbit's school. A few simple facts are general knowledge rather than from Burgess
(for example, that a bat is the only furry animal that can really fly). Every
passage passed an automated fact check (`npm run review`). The headings, picture
captions and the final opinion sentences are Claude's.

| Passage id | Chapter of *The Burgess Animal Book for Children* | How it was changed |
| --- | --- | --- |
| `beaver` | XII. A Lumberman and Engineer | Facts retold by Claude as a short article |
| `muskrat` | XIII. A Worker and a Robber | Facts retold by Claude as a short article |
| `woodchuck` | VII. Johnny Chuck Joins the Class | Facts retold by Claude as a short article |
| `squirrel` | V. The Squirrels of the Trees | Facts retold by Claude as a short article |
| `skunk` | XXII. An Independent Family | Facts retold by Claude as a short article |
| `porcupine` | XI. A Fellow With a Thousand Spears | Facts retold by Claude as a short article |
| `opossum` | XXXIV. Unc' Billy and Old Mrs. Possum | Facts retold by Claude as a short article |
| `rabbit` | I. Jenny Wren Gives Peter Rabbit an Idea, and II. Peter and Jumper Go to School | Facts retold by Claude as a short article |
| `bat` | XXI. Flitter the Bat and His Family | Facts retold by Claude as a short article |
| `mole` | XX. Four Busy Little Miners | Facts retold by Claude as a short article |

## Longer reading (level 17)

[src/content/longtexts.ts](src/content/longtexts.ts).

### In the author's own words

McGuffey numbers every line as its own paragraph; the lines are grouped into
paragraphs here, and quotation marks repeated at the start of each line of a speech
are joined. Captions and bold words in the fact passages are added for this app.

| Passage id | Source | Lesson | Edits |
| --- | --- | --- | --- |
| `the-quarrel` | *McGuffey's Second Eclectic Reader* | Lesson XX, The Quarrel | Lines grouped into 2 paragraphs; two long sentences split; the older boy's speech joined into one quotation |
| `sheep-shearing` | *McGuffey's Second Eclectic Reader* | Lesson XXIV, Sheep-Shearing | Lines grouped into 2 paragraphs; three long sentences split; scan typo "corning" fixed |
| `grandfathers-story` | *McGuffey's Second Eclectic Reader* | Lesson LIV, Grandfather's Story | Lines grouped into 3 paragraphs; one long sentence split |
| `the-kingbird` | *McGuffey's Second Eclectic Reader* | Lesson XVIII, The Kingbird | Lines grouped into 3 paragraphs; "Is not" to "Isn't"; "KINGBIRD" lowercased |
| `johnnys-snowstorm` | *McGuffey's Third Eclectic Reader* | Lesson II, Johnny's First Snowstorm | Lines grouped into 5 paragraphs; two long sentences split; scan page headers and the typo "carne" removed; the mother's 1879 explanation that snowflakes are frozen "drops of water" (that describes sleet) cut to "The snowflakes, Johnny, fall from the clouds." |

### Retold by Claude

| Passage id | Source | Chapter or story | How it was changed |
| --- | --- | --- | --- |
| `alfred-cakes` | *Fifty Famous Stories Retold* | King Alfred and the Cakes | Retold by Claude in two paragraphs; the woman striking the king is left out |
| `bell-atri` | *Fifty Famous Stories Retold* | The Bell of Atri | Retold by Claude in three paragraphs |
| `whittington` | *Fifty Famous Stories Retold* | Whittington and His Cat (parts I to V) | Retold by Claude in five paragraphs |
| `woodpeckers` | *The Burgess Bird Book for Children* | XI. Drummers and Carpenters | Facts retold by Claude as an article, with a few general facts; fact-checked |
| `hummingbirds` | *The Burgess Bird Book for Children* | XXXV. A Butcher and a Hummer | Facts retold by Claude as an article, with a few general facts (size, weight, the Gulf of Mexico crossing); fact-checked |
| `canada-geese` | *The Burgess Bird Book for Children* | XXXVIII. Honker and Dippy Arrive | Facts retold by Claude as an article, with a few general facts (the V, nesting, goslings); fact-checked |

## Pairs to compare (level 16)

[src/content/pairs.ts](src/content/pairs.ts) shows two of the passages above side by
side. It adds only the comparison questions; the texts are the fables and fact
passages listed above.

## Variants

Retries rotate through distinct texts first: each lesson walks its texts in a fixed
order (the author's own words first, then retellings), and a retry carries on where
the last attempt stopped. Variants are only a fallback where a lesson has no other
texts to rotate to.

[src/content/variants.json](src/content/variants.json) holds those versions, written
by Claude (`npm run variants`): 12 for the short fact passages (no real nonfiction fits
their format of heading, bold word and opinion sentence without heavy edits), and up
to 2 for the Canada geese article (the only full-length article). Each is a re-dressing
of one passage above about a different real animal, keeps that passage's `sourceUrl`,
names it in `from`, and passed an automated fact check. The 15 fable variants made
earlier were removed once the real fables and the rotation made them unnecessary. The
attempts and checks for every variant are in
[src/content/variants-review.json](src/content/variants-review.json).

## Lessons with no source text

The lessons in levels 1 to 5 (feelings, synonyms, two characters, said or true,
feelings from actions), the idiom lesson (13a) and the point-of-view lesson (14b)
use original sentences built in code from word lists in
[src/content/words.ts](src/content/words.ts),
[src/content/actions.ts](src/content/actions.ts) and
[src/content/phrases.ts](src/content/phrases.ts). They don't come from any book.
