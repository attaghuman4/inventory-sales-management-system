export default function SearchBar({ value, onChange, placeholder = "Search..." }) {
  return (
    <div className="search-box">
      <i className="bi bi-search"></i>
      <input
        type="text"
        className="form-control"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button type="button" className="search-clear" onClick={() => onChange("")} aria-label="Clear">
          <i className="bi bi-x-lg"></i>
        </button>
      )}
    </div>
  );
}
