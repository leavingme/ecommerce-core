frappe.ui.form.on("Ecommerce Store", {
	setup(frm) {
		for (const field of ["bonded_warehouse", "self_ship_warehouse"]) {
			frm.set_query(field, () => ({ filters: { company: frm.doc.company, disabled: 0, is_group: 0 } }));
		}
	},
	refresh(frm) {
		if (!frm.is_new()) frm.add_custom_button("店铺授权", () =>
			frappe.set_route("Form", "Ecommerce Authorization", frm.doc.name));
	},
});
