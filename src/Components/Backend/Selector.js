// Card grid for the source and layout screens; the same design as the layout selector in Advanced Post Block
const Selector = ({ title, items, onSelect, children }) => <div className='bicbLayoutSelector'>
	<h2>{title}</h2>

	<div className='bicbLayouts'>
		{items.map(({ label, value, icon }) => <div key={value} className='bicbLayout' onClick={() => onSelect(value)}>
			{icon}

			<div className='label'>{label}</div>
		</div>)}
	</div>

	{children}
</div>;
export default Selector;
