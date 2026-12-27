import frappe
from frappe.model.document import Document


class EcommerceOrder(Document):
	def validate(self):
		if not frappe.db.exists("Ecommerce Store", {"name": self.store, "seller_id": self.seller_id}):
			frappe.throw("订单所属店铺不一致。")
		if self.name != f"{self.seller_id}-{self.order_id}":
			frappe.throw("平台订单标识不一致。")
