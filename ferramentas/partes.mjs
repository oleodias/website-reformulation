/*
 * Copia partes/cabecalho.html e partes/rodape.html para TODAS as páginas.
 * Mudou o menu ou o rodapé? Edite o arquivo em partes/ e rode:  node ferramentas/partes.mjs
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join( dirname( fileURLToPath( import.meta.url ) ), '..' );
const partes = [ 'cabecalho', 'rodape' ].map( ( n ) => [ n, readFileSync( join( raiz, 'partes', n + '.html' ), 'utf8' ).trim() ] );
const paginas = [];
( function procura( pasta ) {
	for ( const e of readdirSync( pasta, { withFileTypes: true } ) ) {
		if ( e.name.startsWith( '.' ) || [ 'node_modules', 'partes' ].includes( e.name ) ) { continue; }
		const c = join( pasta, e.name );
		if ( e.isDirectory() ) { procura( c ); } else if ( e.name.endsWith( '.html' ) ) { paginas.push( c ); }
	}
} )( raiz );

let mudou = 0;
for ( const p of paginas ) {
	const antes = readFileSync( p, 'utf8' );
	const nivel = '../'.repeat( relative( raiz, p ).split( sep ).length - 1 );
	let h = antes;
	for ( const [ nome, html ] of partes ) {
		const ini = `<!-- inicio:${ nome } (editar em partes/${ nome }.html) -->`, fim = `<!-- fim:${ nome } -->`;
		const a = h.indexOf( ini ), b = h.indexOf( fim );
		if ( a < 0 || b < 0 ) { continue; }
		h = h.slice( 0, a + ini.length ) + '\n' + html.replaceAll( '{{raiz}}', nivel ).replaceAll( 'href=""', 'href="./"' ) + '\n' + h.slice( b );
	}
	if ( h !== antes ) { writeFileSync( p, h ); mudou++; }
}
console.log( `${ paginas.length } páginas conferidas, ${ mudou } atualizadas.` );
