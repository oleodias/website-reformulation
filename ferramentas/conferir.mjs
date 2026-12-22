/*
 * Confere o site inteiro em 390, 820 e 1440 px. Não altera nenhuma página.
 *   node ferramentas/conferir.mjs                      todas as páginas
 *   node ferramentas/conferir.mjs contato produtos     só as páginas com esses nomes no endereço ("home" = página inicial)
 *   node ferramentas/conferir.mjs --fotos=/pasta home  também salva fotos das páginas
 * Aponta: erro no console, arquivo que não carrega, rolagem lateral, imagem, link ou âncora quebrados
 * e cabeçalho/rodapé diferentes de partes/. Links para outros sites não são testados.
 * Precisa do Playwright (já vem na sessão do Claude na nuvem). O site não depende deste arquivo.
 */
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, normalize, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire( import.meta.url )( 'playwright' );
const raiz = join( dirname( fileURLToPath( import.meta.url ) ), '..' );
const argumentos = process.argv.slice( 2 );
const fotos = argumentos.find( ( a ) => a.startsWith( '--fotos=' ) )?.slice( 8 );
const filtros = argumentos.filter( ( a ) => ! a.startsWith( '--' ) );
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.pdf': 'application/pdf' };

/* Mesma subpasta do GitHub Pages: um caminho começando com "/" aparece como quebrado aqui também. */
const PASTA = '/website-reformulation/';
function arquivo( caminho ) {
	if ( ! caminho.startsWith( PASTA ) ) { return null; }
	let a = normalize( join( raiz, decodeURIComponent( caminho.slice( PASTA.length ) ) ) );
	if ( relative( raiz, a ).startsWith( '..' ) || ! existsSync( a ) ) { return null; }
	if ( statSync( a ).isDirectory() ) { a = join( a, 'index.html' ); }
	return existsSync( a ) ? a : null;
}
const servidor = createServer( ( req, res ) => {
	const a = arquivo( new URL( req.url, 'http://x' ).pathname );
	if ( ! a ) { res.writeHead( 404 ).end(); return; }
	res.writeHead( 200, { 'Content-Type': TIPOS[ extname( a ).toLowerCase() ] || 'application/octet-stream' } ).end( readFileSync( a ) );
} );
await new Promise( ( ok ) => servidor.listen( 0, '127.0.0.1', ok ) );
const origem = `http://127.0.0.1:${ servidor.address().port }`;

const todas = [];
( function procura( pasta ) {
	for ( const e of readdirSync( pasta, { withFileTypes: true } ) ) {
		if ( e.name.startsWith( '.' ) || [ 'node_modules', 'partes' ].includes( e.name ) ) { continue; }
		const c = join( pasta, e.name );
		if ( e.isDirectory() ) { procura( c ); } else if ( e.name.endsWith( '.html' ) ) { todas.push( relative( raiz, c ).split( sep ).join( '/' ).replace( /index\.html$/, '' ) ); }
	}
} )( raiz );
const paginas = filtros.length ? todas.filter( ( p ) => filtros.some( ( f ) => f === 'home' ? p === '' : p.includes( f ) ) ) : todas;
if ( ! paginas.length ) { console.error( 'Nenhuma página com esse nome.' ); process.exit( 2 ); }

const problemas = new Map(), links = new Map();
const anota = ( texto, onde ) => { if ( ! problemas.has( texto ) ) { problemas.set( texto, new Set() ); } problemas.get( texto ).add( onde ); };

for ( const p of paginas ) {
	const h = readFileSync( arquivo( PASTA + p ), 'utf8' ), nivel = '../'.repeat( p.split( '/' ).length - 1 );
	for ( const nome of [ 'cabecalho', 'rodape' ] ) {
		const ini = `<!-- inicio:${ nome } (editar em partes/${ nome }.html) -->`, a = h.indexOf( ini ), b = h.indexOf( `<!-- fim:${ nome } -->` );
		const certo = readFileSync( join( raiz, 'partes', nome + '.html' ), 'utf8' ).trim().replaceAll( '{{raiz}}', nivel ).replaceAll( 'href=""', 'href="./"' );
		if ( a < 0 || b < 0 || h.slice( a + ini.length, b ).trim() !== certo ) { anota( `${ nome } diferente de partes/ (rode node ferramentas/partes.mjs)`, '/' + p ); }
	}
}

if ( fotos ) { mkdirSync( fotos, { recursive: true } ); }
const navegador = await chromium.launch();
const fila = [ 1440, 820, 390 ].flatMap( ( largura ) => paginas.map( ( p ) => [ largura, p ] ) );
async function confere( largura, p ) {
	const onde = `/${ p } (${ largura } px)`;
	const aba = await navegador.newPage( { viewport: { width: largura, height: 900 }, reducedMotion: 'reduce' } );
	try {
		aba.on( 'console', ( m ) => { if ( m.type() === 'error' && ! m.text().startsWith( 'Failed to load resource' ) ) { anota( 'erro no console: ' + m.text(), onde ); } } );
		aba.on( 'pageerror', ( e ) => anota( 'erro de JavaScript: ' + e.message, onde ) );
		aba.on( 'response', ( r ) => { if ( r.status() >= 400 ) { anota( `não carregou (${ r.status() }): ${ r.url().replace( origem, '' ) }`, onde ); } } );
		aba.on( 'requestfailed', ( r ) => { if ( r.failure()?.errorText !== 'net::ERR_ABORTED' ) { anota( 'não carregou: ' + r.url().replace( origem, '' ), onde ); } } );
		/* A página 404 calcula a pasta pelo endereço github.io; aqui a pasta é informada na mão. */
		if ( p === '404.html' ) {
			await aba.route( '**/404.html', ( r ) => r.fulfill( { contentType: TIPOS[ '.html' ], body: readFileSync( join( raiz, p ), 'utf8' ).replace( /<script>[^<]*GitHub Pages[\s\S]*?<\/script>/, `<base href="${ PASTA }">` ) } ) );
		}
		await aba.goto( origem + PASTA + p );
		await aba.evaluate( async () => {
			for ( let y = 0; y < document.documentElement.scrollHeight; y += 700 ) { scrollTo( 0, y ); await new Promise( ( r ) => setTimeout( r, 30 ) ); }
			scrollTo( 0, 0 );
		} );
		await aba.waitForTimeout( 200 );
		const d = await aba.evaluate( ( l ) => ( {
			sobra: document.documentElement.scrollWidth - l,
			imagens: [ ...document.images ].filter( ( i ) => i.complete && ! i.naturalWidth && i.getAttribute( 'src' ) ).map( ( i ) => i.getAttribute( 'src' ) ),
			links: [ ...document.querySelectorAll( 'a[href]' ) ].filter( ( a ) => a.getAttribute( 'href' ) !== '#' ).map( ( a ) => a.href )
		} ), largura );
		if ( d.sobra > 0 ) { anota( `rolagem lateral de ${ d.sobra } px`, onde ); }
		d.imagens.forEach( ( i ) => anota( 'imagem quebrada: ' + i, onde ) );
		d.links.filter( ( l ) => l.startsWith( origem ) ).forEach( ( l ) => { if ( ! links.has( l ) ) { links.set( l, '/' + p ); } } );
		if ( fotos ) { await aba.screenshot( { path: join( fotos, `${ p.replace( /\/$/, '' ).replace( /\W+/g, '-' ) || 'home' }-${ largura }.png` ), fullPage: true } ); }
	} catch ( e ) { anota( 'não foi possível conferir: ' + e.message.split( '\n' )[ 0 ], onde ); } finally { await aba.close(); }
}
await Promise.all( Array.from( { length: 4 }, async () => { while ( fila.length ) { await confere( ...fila.shift() ); } } ) );
await navegador.close();
servidor.close();

for ( const [ l, onde ] of links ) {
	const u = new URL( l ), a = arquivo( u.pathname ), ancora = decodeURIComponent( u.hash.slice( 1 ) );
	if ( ! a ) { anota( 'link quebrado: ' + u.pathname, onde ); }
	else if ( ancora && a.endsWith( '.html' ) && ! readFileSync( a, 'utf8' ).includes( `id="${ ancora }"` ) ) { anota( `âncora que não existe: ${ u.pathname }#${ ancora }`, onde ); }
}

console.log( `${ paginas.length } páginas em 390, 820 e 1440 px, ${ links.size } links internos.` );
for ( const [ texto, onde ] of problemas ) { console.log( `- ${ texto }\n    ${ [ ...onde ].slice( 0, 4 ).join( ', ' ) }${ onde.size > 4 ? ` e mais ${ onde.size - 4 }` : '' }` ); }
console.log( problemas.size ? `${ problemas.size } problema(s) encontrado(s).` : 'Tudo certo.' );
process.exitCode = problemas.size ? 1 : 0;
