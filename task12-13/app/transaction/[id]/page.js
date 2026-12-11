import Details from '../../../components/Details.js';

export default async function Page({ params }) {
  const { id } = await params;
  return <Details id={id} />;
}
