function InputField({ placeholder, type = "text", icon, value, onChange }) {
  return (
    <div className="input-group">
      <span>{icon}</span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}

export default InputField;