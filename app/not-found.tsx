import {App} from "../src/StoreApp";
export default function Missing(){
  return <App pageContent={<main className="text-page"><p className="eyebrow">404</p>
    <h1>Page not found</h1><a className="button button--dark" href="/">Back to Crays Store</a></main>}/>;
}
