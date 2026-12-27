import frappe
from frappe.model.document import Document


class EcommerceAuthorization(Document):
	def validate(self):
		store = frappe.get_doc("Ecommerce Store", self.store)
		if not self.is_new() or (self.platform, self.seller_id) != (store.platform, store.seller_id):
			frappe.throw("授权关系由店铺和连接器维护。")

	def on_trash(self):
		frappe.throw("请通过电商店铺管理授权关系。")
