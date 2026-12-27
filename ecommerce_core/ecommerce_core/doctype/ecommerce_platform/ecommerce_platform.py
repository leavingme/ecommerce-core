import frappe
from frappe.model.document import Document


class EcommercePlatform(Document):
	def validate(self):
		if not self.is_new():
			for field in ("platform_code", "app_id", "callback_url", "default_seller_id"):
				if self.has_value_changed(field):
					frappe.throw("平台标识和授权回调由连接器维护。")

	def on_trash(self):
		frappe.throw("请停用平台以保留授权及业务关联。")
