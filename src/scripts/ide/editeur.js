/*! CodeMirror 6 et Lezer : MIT, (c) Marijn Haverbeke et contributeurs, voir /licences-ide.txt */
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import {
  bracketMatching,
  delimitedIndent,
  HighlightStyle,
  indentNodeProp,
  indentOnInput,
  indentUnit,
  LRLanguage,
  syntaxHighlighting,
} from '@codemirror/language';
import { highlightSelectionMatches, search, searchKeymap } from '@codemirror/search';
import { Compartment, EditorState, Prec, StateEffect, StateField } from '@codemirror/state';
import {
  Decoration,
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import { tags } from '@lezer/highlight';
import { parser } from '@lezer/php';
import { COULEURS_DE_L_IDE as c } from './couleurs.js';

// Top « Program » : du PHP seul, sans gabarit HTML ni balise <?php.
const languePhp = LRLanguage.define({
  name: 'php',
  parser: parser.configure({
    top: 'Program',
    props: [
      indentNodeProp.add({
        'Block DeclarationList SwitchBody MatchBlock EnumBody': delimitedIndent({ closing: '}' }),
        'ParamList ArgList': delimitedIndent({ closing: ')' }),
        ArrayExpression: delimitedIndent({ closing: ']' }),
      }),
    ],
  }),
  languageData: {
    commentTokens: { line: '//', block: { open: '/*', close: '*/' } },
    indentOnInput: /^\s*(?:\}|\)|\]|else\b|elseif\b|catch\b|finally\b)$/,
    wordChars: '$',
  },
});

const coloration = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.definitionKeyword, tags.modifier, tags.operatorKeyword, tags.bool, tags.null, tags.self], color: c.motCle },
  { tag: [tags.string, tags.special(tags.string)], color: c.chaine },
  { tag: tags.number, color: c.nombre },
  { tag: [tags.variableName, tags.special(tags.variableName)], color: c.variable },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName), tags.function(tags.definition(tags.variableName))], color: c.fonction },
  { tag: [tags.comment, tags.docComment], color: c.commentaire, fontStyle: 'italic' },
  { tag: [tags.typeName, tags.className, tags.namespace], color: c.type },
  { tag: [tags.propertyName, tags.attributeName], color: c.variable },
  { tag: tags.constant(tags.variableName), color: c.variable, fontStyle: 'italic' },
  { tag: tags.invalid, color: c.erreur },
]);

const theme = EditorView.theme(
  {
    '&': { height: '100%', color: c.texte, backgroundColor: c.fond, fontSize: 'var(--taille-du-code, 13px)' },
    '&.cm-focused': { outline: 'none' },
    '.cm-scroller': {
      fontFamily: "'JetBrains Mono', ui-monospace, monospace",
      fontVariantLigatures: 'none',
      fontFeatureSettings: '"liga" 0, "calt" 0',
      lineHeight: '1.6',
    },
    '.cm-content': { caretColor: c.curseur, padding: '6px 0' },
    '.cm-cursor, .cm-dropCursor': { borderLeftColor: c.curseur, borderLeftWidth: '2px' },
    '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': { backgroundColor: c.selection },
    '.cm-gutters': { backgroundColor: c.fond, color: c.numeros, border: 'none', paddingRight: '6px' },
    '.cm-activeLine': { backgroundColor: c.ligneActive },
    '.cm-activeLineGutter': { backgroundColor: c.ligneActive, color: c.texte },
    '.cm-matchingBracket, .cm-nonmatchingBracket': { backgroundColor: c.bordure, outline: `1px solid ${c.discret}` },
    '.cm-selectionMatch': { backgroundColor: c.ligneActive, outline: `1px solid ${c.bordure}` },
    '.cm-ligne-en-erreur': { backgroundColor: `${c.erreur}26`, boxShadow: `inset 2px 0 0 ${c.erreur}` },
    '.cm-panels': { backgroundColor: c.barre, color: c.texte, borderColor: c.bordure },
    '.cm-panels input, .cm-panels button': { fontFamily: 'inherit', color: c.texte },
    '.cm-searchMatch': { backgroundColor: `${c.accent}55` },
    '.cm-searchMatch.cm-searchMatch-selected': { backgroundColor: `${c.accent}99` },
  },
  { dark: true },
);

const marquerLErreur = StateEffect.define();
const ligneEnErreur = StateField.define({
  create: () => Decoration.none,
  update(decorations, transaction) {
    let suite = transaction.docChanged ? Decoration.none : decorations.map(transaction.changes);
    for (const effet of transaction.effects) {
      if (!effet.is(marquerLErreur)) continue;
      const numero = effet.value;
      suite =
        numero && numero <= transaction.state.doc.lines
          ? Decoration.set([Decoration.line({ class: 'cm-ligne-en-erreur' }).range(transaction.state.doc.line(numero).from)])
          : Decoration.none;
    }
    return suite;
  },
  provide: (champ) => EditorView.decorations.from(champ),
});

/**
 * @param {HTMLElement} hote
 * @param {{ texte: string, lectureSeule: boolean, libelle: string, aide: string, auToucher: boolean, quandModifie?: (texte: string) => void, quandDeplace?: (position: { ligne: number, colonne: number }) => void, quandExecuter?: () => void, quandTabChange?: (tabSortDeLEditeur: boolean) => void }} reglages
 */
export function creerEditeur(hote, reglages) {
  const lectureSeule = new Compartment();
  // Au clavier, le code en lecture seule reste parcourable (et cherchable) ; au toucher, pas de clavier virtuel pour rien.
  const modeLectureSeule = (actif) => [EditorState.readOnly.of(actif), EditorView.editable.of(!actif || !reglages.auToucher)];
  let tabSortDeLEditeur = false;
  const basculerTab = (vue) => {
    tabSortDeLEditeur = !tabSortDeLEditeur;
    vue.setTabFocusMode(tabSortDeLEditeur);
    reglages.quandTabChange?.(tabSortDeLEditeur);
    return true;
  };
  const vue = new EditorView({
    parent: hote,
    state: EditorState.create({
      doc: reglages.texte,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightSpecialChars(),
        history(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        highlightActiveLine(),
        highlightSelectionMatches(),
        search({ top: true }),
        EditorState.tabSize.of(4),
        indentUnit.of('    '),
        languePhp,
        syntaxHighlighting(coloration),
        theme,
        ligneEnErreur,
        lectureSeule.of(modeLectureSeule(reglages.lectureSeule)),
        Prec.highest(
          keymap.of([
            { key: 'Mod-Enter', run: () => (reglages.quandExecuter?.(), true) },
            { key: 'Ctrl-Enter', run: () => (reglages.quandExecuter?.(), true) },
            { key: 'Ctrl-m', run: basculerTab },
          ]),
        ),
        keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, indentWithTab]),
        EditorView.contentAttributes.of({ 'aria-label': reglages.libelle, 'aria-describedby': reglages.aide }),
        EditorView.updateListener.of((miseAJour) => {
          if (miseAJour.docChanged) reglages.quandModifie?.(miseAJour.state.doc.toString());
          if (miseAJour.docChanged || miseAJour.selectionSet) {
            const tete = miseAJour.state.selection.main.head;
            const ligne = miseAJour.state.doc.lineAt(tete);
            reglages.quandDeplace?.({ ligne: ligne.number, colonne: tete - ligne.from + 1 });
          }
        }),
      ],
    }),
  });

  return {
    lire: () => vue.state.doc.toString(),
    remplacer(texte) {
      vue.dispatch({ changes: { from: 0, to: vue.state.doc.length, insert: texte }, effects: marquerLErreur.of(null) });
    },
    changerLectureSeule(actif) {
      vue.dispatch({ effects: lectureSeule.reconfigure(modeLectureSeule(actif)) });
    },
    marquerErreur(numero) {
      vue.dispatch({ effects: marquerLErreur.of(numero) });
    },
    concentrer: () => vue.focus(),
    vue,
  };
}
