/**
 * @typedef {Object} Section
 * @property {string} id
 * @property {string} title
 * @property {string} lead
 * @property {string} html
 */

/**
 * @typedef {Object} Chapter
 * @property {string} id
 * @property {number} n
 * @property {string} title
 * @property {string} short
 * @property {string} intro
 * @property {Section[]} sections
 */

/**
 * @typedef {Object} Formula
 * @property {string} id
 * @property {number} ch
 * @property {string} name
 * @property {string} tex
 * @property {Record<string, [string, string, string]>} legend
 */

/**
 * @typedef {Object} Question
 * @property {string} id
 * @property {number} ch
 * @property {string[]} th
 * @property {'qcm'|'multi'|'vf'|'ordre'|'assoc'} type
 * @property {string} q
 * @property {string} expl
 * @property {string} [ref]
 * @property {string} [f]
 * @property {string} [hl]
 * @property {Array<[string, boolean, string?]>} [opts]
 * @property {boolean} [ans]
 * @property {string[]} [items]
 * @property {Array<[string, string]>} [pairs]
 */

/**
 * @typedef {Object} AppState
 * @property {number} xp
 * @property {Record<string, number>} read
 * @property {Record<string, number>} viz
 * @property {Record<string, number>} best
 * @property {number} answered
 * @property {number} correct
 * @property {{ last: string, days: number }} streak
 * @property {string[]} review
 * @property {Record<string, string>} badges
 * @property {number} bestCombo
 * @property {number} sessions
 * @property {Record<string, number>} checks
 * @property {''|'light'|'dark'} theme
 * @property {number} vol
 * @property {boolean} gloss
 */

export {};
