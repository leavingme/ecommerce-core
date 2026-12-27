frappe.listview_settings["Ecommerce Order"] = {
	onload(list) {
		list.page.add_inner_button("拉取小红书订单", () => frappe.hengtai_ecommerce.promptSync(() => list.refresh()));
		list.page.add_inner_button("待核对建单", () => list.filter_area.add([["Ecommerce Order", "review_status", "=", "待核对建单"]]));
		list.page.add_inner_button("运单回传", () => frappe.set_route("ecommerce-waybills"));
	},
};
