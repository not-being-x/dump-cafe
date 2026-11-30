import paquet from '../../package.json';

// Lu par la CI après un déploiement pour vérifier que la bonne version est en ligne.
export function GET() {
  return new Response(`${paquet.version}\n`);
}
