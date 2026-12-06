// the search box on the home page: sends the query to the Search page, which runs it
export default function HomeSearch() {
  return (
    <form className="query-row home-search" action="/search" method="get" role="search">
      <label htmlFor="home-q" className="visually-hidden">Search what skiers said</label>
      <input id="home-q" name="q" type="search" placeholder="What resorts have the shortest lift lines?" />
      <button className="primary" type="submit">Search</button>
    </form>
  );
}
