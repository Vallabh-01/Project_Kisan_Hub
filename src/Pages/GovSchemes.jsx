import News from "../Components/News";
import SchemeList from "../Components/SchemeList";

export default function GovSchemes() {
  return (
    <>
      <h1>Government schemes</h1>
      <div className="hub-grid">
        <SchemeList />
        <News title="Policy news" endpoint="/api/scheme-news" />
      </div>
    </>
  );
}
