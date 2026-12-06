
import Cart from '../models/Cart.js';
import Meal from '../models/Meal.js';

// Normalize delivery slot text to handle different dash characters
const normalizeSlot = (slot) =>
  String(slot).replace(/[–—−]/g, '-').trim();

// Get the logged-in customer's cart
export const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id })
      .populate({
        path: 'items.meal',
        select: 'name description price discountedPrice images chef availability isAvailable isActive',
      });

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    res.status(200).json({
      success: true,
      cart,
    });
  } catch (error) {
    next(error);
  }
};

// Add a meal to the cart
export const addToCart = async (req, res, next) => {
  try {
    const {
      mealId,
      quantity = 1,
      deliveryDate,
      deliverySlot,
      specialInstructions,
    } = req.body;

    if (!mealId || !deliveryDate || !deliverySlot) {
      return res.status(400).json({
        success: false,
        message: 'Meal, delivery date and delivery slot are required',
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be between 1 and 20',
      });
    }

    const meal = await Meal.findOne({
      _id: mealId,
      isActive: true,
      isAvailable: true,
    });

    if (!meal) {
      return res.status(404).json({
        success: false,
        message: 'Meal not found or currently unavailable',
      });
    }

    // Match slots even if the request uses a different dash character
    const matchedSlot = meal.availability?.slots?.find(
      (slot) => normalizeSlot(slot) === normalizeSlot(deliverySlot)
    );

    if (!matchedSlot) {
      return res.status(400).json({
        success: false,
        message: 'Selected delivery slot is not available for this meal',
      });
    }

    const date = new Date(deliveryDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid delivery date',
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (date < today) {
      return res.status(400).json({
        success: false,
        message: 'Delivery date cannot be in the past',
      });
    }

    if (
      meal.availability.days?.length &&
      !meal.availability.days.includes(date.getDay())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Meal is not available on the selected day',
      });
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingItem = cart.items.find(
      (item) =>
        item.meal.toString() === mealId &&
        item.deliverySlot === matchedSlot &&
        new Date(item.deliveryDate).toDateString() === date.toDateString()
    );

    if (existingItem) {
      if (existingItem.quantity + quantity > 20) {
        return res.status(400).json({
          success: false,
          message: 'Maximum quantity of 20 exceeded',
        });
      }

      existingItem.quantity += quantity;
      existingItem.specialInstructions =
        specialInstructions ?? existingItem.specialInstructions;
    } else {
      cart.items.push({
        meal: meal._id,
        quantity,
        deliveryDate: date,
        deliverySlot: matchedSlot,
        priceAtAdd: meal.effectivePrice,
        specialInstructions,
      });
    }

    await cart.save();

    cart = await Cart.findById(cart._id).populate('items.meal');

    res.status(200).json({
      success: true,
      message: 'Meal added to cart successfully',
      cart,
    });
  } catch (error) {
    next(error);
  }
};

// Update cart item quantity

export const updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be between 1 and 20',
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    const item = cart.items.id(req.params.itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found',
      });
    }

    item.quantity = quantity;
    await cart.save();

    const updatedCart = await Cart.findById(cart._id).populate({
      path: 'items.meal',
      select: 'name description price discountedPrice images chef availability isAvailable isActive',
    });

    res.status(200).json({
      success: true,
      message: 'Cart quantity updated successfully',
      cart: updatedCart,
    });
  } catch (error) {
    next(error);
  }
};


// Remove an item from cart

export const removeFromCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    const item = cart.items.id(req.params.itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found',
      });
    }

    item.deleteOne();
    await cart.save();

    const updatedCart = await Cart.findById(cart._id).populate({
      path: 'items.meal',
      select: 'name description price discountedPrice images chef availability isAvailable isActive',
    });

    res.status(200).json({
      success: true,
      message: 'Meal removed from cart successfully',
      cart: updatedCart,
    });
  } catch (error) {
    next(error);
  }
};


// Clear the customer's cart

export const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    cart.items = [];
    cart.appliedCoupon = undefined;

    await cart.save();

    res.status(200).json({
      success: true,
      message: 'Cart cleared successfully',
      cart,
    });
  } catch (error) {
    next(error);
  }
};
