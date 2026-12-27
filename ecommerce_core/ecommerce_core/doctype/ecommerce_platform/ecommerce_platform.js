frappe.ui.form.on("Ecommerce Platform", {
	refresh(frm) {
		if (frm.is_new()) return;
		for (const [label, target] of [["电商店铺", "Ecommerce Store"], ["店铺授权", "Ecommerce Authorization"]]) {
			frm.add_custom_button(label, () => {
				frappe.route_options = { platform: frm.doc.name };
				frappe.set_route("List", target);
			});
		}
	},
});
