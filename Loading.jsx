export default function Loading({ text }) {
  return (
    <div className="btc-loader">
      <div className="btc-loader-stage">
        <div className="btc-loader-orbit">
          <span className="btc-loader-dot" />
          <span className="btc-loader-dot" />
          <span className="btc-loader-dot" />
        </div>
        <div className="btc-loader-coin">
          <span className="btc-loader-symbol">₿</span>
        </div>
      </div>
      {text && <p className="btc-loader-text">{text}</p>}
    </div>
  );
}