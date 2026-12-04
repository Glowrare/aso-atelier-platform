/**
 * Shapes of the shop documents, for the editor only.
 * There is no runtime code in this file. VS Code and Cursor read it
 * because each app includes this path from jsconfig.json.
 *
 * Tag a value with @type {Product} to see its fields while typing.
 */

/**
 * @typedef {'xs'|'s'|'m'|'l'|'xl'|'xxl'|'os'} SizeId
 */

/**
 * @typedef {'Men'|'Women'|'Kids'|'Accessories'|'Matching'} ProductCategory
 */

/**
 * @typedef {'African'|'Tops'|'Dresses'} ProductSubcategory
 */

/**
 * @typedef {'womenToKids'|'menToKids'|'womenToMen'|'topBottom'} ComboType
 */

/**
 * @typedef {'Women'|'Men'|'Kids'|'Top'|'Bottom'} ComboGroup
 */

/**
 * @typedef {'Pending'|'Delivered'|'Cancelled'} DeliveryStatus
 */

/**
 * One sellable size and how many are left.
 * @typedef {Object} SizeStock
 * @property {SizeId} id
 * @property {number} count
 */

/**
 * A colour offered on a product. `colour` is the colour document id.
 * `sizes` is a list for a normal garment, or one list per combo group.
 * @typedef {Object} ProductColour
 * @property {string} colour
 * @property {number} price
 * @property {SizeStock[] | Partial<Record<ComboGroup, SizeStock[]>>} sizes
 */

/**
 * A document in `allProducts`. `id` is the Firestore document id.
 * @typedef {Object} Product
 * @property {string} [id]
 * @property {string} name
 * @property {ProductCategory} category
 * @property {ProductSubcategory[]} subcategory
 * @property {string[]} image
 * @property {string} description
 * @property {boolean} featured
 * @property {string} defaultColour
 * @property {boolean} [isCombo]
 * @property {ComboType|''} [comboType] Empty when grouped inventory is disabled.
 * @property {boolean} [isOneSize]
 * @property {ProductColour[]} colours
 */

/**
 * A document in `colours`.
 * @typedef {Object} Colour
 * @property {string} [id]
 * @property {string} name
 * @property {string} palette Hex colour, for example "#162454".
 */

/**
 * A document in `users`.
 * @typedef {Object} UserProfile
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} email
 * @property {string} phoneNumber
 * @property {boolean} isAdmin
 * @property {object} createdAt Firestore timestamp.
 */

/**
 * A size id, or one size id per combo group.
 * @typedef {SizeId | Partial<Record<ComboGroup, SizeId>>} SelectedSize
 */

/**
 * One line in a cart or an order.
 * @typedef {Object} OrderItem
 * @property {string} id Product document id.
 * @property {string} name
 * @property {string} image
 * @property {string} category
 * @property {string} selectedColour
 * @property {SelectedSize} size
 * @property {number} qty
 * @property {number} maxQty
 * @property {number} price
 * @property {boolean} isCombo
 * @property {boolean} isOneSize
 */

/**
 * @typedef {Object} ShippingDetails
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} address
 * @property {string} aptSuite
 * @property {string} city
 * @property {string} state
 * @property {string} zip
 * @property {string} country
 * @property {string} email
 */

/**
 * @typedef {Object} PaymentDetails
 * @property {string} paymentMethod
 * @property {string} paymentStatus
 * @property {string} paymentIntentId
 * @property {number} paymentAmount
 */

/**
 * Totals stored on a cart and on an order.
 * @typedef {Object} CartTotals
 * @property {number} subTotal
 * @property {number} shippingCost
 * @property {number} tax
 * @property {number} total
 */

/**
 * The cart kept in the browser.
 * @typedef {CartTotals & { orderItems: OrderItem[] }} Cart
 */

/**
 * What the shop posts to `/api/checkout`, before the server adds the order number.
 * @typedef {Cart & { paymentDetails: PaymentDetails, shippingDetails: ShippingDetails, userId: string | null }} CheckoutRequest
 */

/**
 * A document in `orders`.
 * @typedef {Cart & { id?: string, orderId: string, userId: string | null, deliveryStatus: DeliveryStatus, reviewed: boolean, shippingDetails: ShippingDetails, paymentDetails: PaymentDetails, orderedOn?: object, approvedOn?: object, cancelledOn?: object }} Order
 */

/**
 * One product review inside a review document.
 * @typedef {Object} ProductReview
 * @property {string} prodId
 * @property {number} rating
 * @property {string} comment
 * @property {string} title
 */

/**
 * A document in `reviews`.
 * @typedef {Object} Review
 * @property {ProductReview[]} reviews
 * @property {string} userId
 * @property {string} orderId
 * @property {object} reviewedOn
 */

/**
 * A document in `messages`.
 * @typedef {Object} ContactMessage
 * @property {string} name
 * @property {string} email
 * @property {string | null} phoneNumber
 * @property {string} message
 * @property {object} sentOn
 */

/**
 * Input for a ready-to-wear product in the seed script.
 * The stored photo is chosen from `id`; `image` on this object is unused.
 * @typedef {Object} ReadyProductInput
 * @property {string} id
 * @property {string} name
 * @property {'Men'|'Women'|'Kids'} category
 * @property {ProductSubcategory[]} subcategory
 * @property {string} [image]
 * @property {string} colour
 * @property {number} price
 * @property {string} [alt]
 * @property {number} [altPrice]
 * @property {Partial<Record<SizeId, number>>} [stock]
 * @property {Partial<Record<SizeId, number>>} [altStock]
 * @property {boolean} [featured]
 * @property {string[]} lines
 */

/**
 * Input for a matching set in the seed script.
 * @typedef {Object} ComboProductInput
 * @property {string} id
 * @property {string} name
 * @property {ProductSubcategory[]} subcategory
 * @property {string} [image]
 * @property {ComboType} comboType
 * @property {ComboGroup[]} groups
 * @property {string} colour
 * @property {number} price
 * @property {Partial<Record<SizeId, number>>} [stock]
 * @property {boolean} [featured]
 * @property {string[]} lines
 */

/**
 * Input for a one-size accessory in the seed script.
 * @typedef {Object} OneSizeProductInput
 * @property {string} id
 * @property {string} name
 * @property {string} [image]
 * @property {string} colour
 * @property {number} price
 * @property {number} count
 * @property {boolean} [featured]
 * @property {string[]} lines
 */
