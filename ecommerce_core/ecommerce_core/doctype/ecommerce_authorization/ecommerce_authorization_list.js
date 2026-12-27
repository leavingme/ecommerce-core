frappe.listview_settings["Ecommerce Authorization"] = {
	add_fields: ["expires_at"],
	get_indicator(doc) {
		if (!doc.expires_at) return ["待授权", "orange", "expires_at,is,not set"];
		const now = frappe.datetime.now_datetime();
		if (doc.expires_at <= now) return ["已过期", "red", "expires_at,<=," + now];
		const soon = frappe.datetime.add_days(frappe.datetime.get_today(), 7) + " 23:59:59";
		if (doc.expires_at <= soon) return ["即将到期", "orange", "expires_at,between," + now + "|" + soon];
		return ["已授权", "green", "expires_at,>," + soon];
	},
};
