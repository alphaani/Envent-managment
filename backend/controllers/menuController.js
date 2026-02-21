import Menu from '../models/Menu.js';

// @desc    Get menus based on user role
// @route   GET /api/menus
// @access  Private
const getMenus = async (req, res, next) => {
    try {
        let query = {};
        // If not admin, only show menus they are allowed to see
        if (req.user.role !== 'admin') {
            query = { rolesAllowed: req.user.role };
        }
        const menus = await Menu.find(query);
        res.json(menus);
    } catch (error) {
        next(error);
    }
};

// @desc    Create a menu item
// @route   POST /api/menus
// @access  Private/Admin
const createMenu = async (req, res, next) => {
    try {
        const { name, route, icon, rolesAllowed } = req.body;
        const menu = await Menu.create({ name, route, icon, rolesAllowed });
        res.status(201).json(menu);
    } catch (error) {
        next(error);
    }
};

// @desc    Update a menu item
// @route   PUT /api/menus/:id
// @access  Private/Admin
const updateMenu = async (req, res, next) => {
    try {
        const menu = await Menu.findById(req.params.id);
        if (menu) {
            menu.name = req.body.name || menu.name;
            menu.route = req.body.route || menu.route;
            menu.icon = req.body.icon || menu.icon;
            menu.rolesAllowed = req.body.rolesAllowed || menu.rolesAllowed;

            const updatedMenu = await menu.save();
            res.json(updatedMenu);
        } else {
            res.status(404);
            throw new Error('Menu not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a menu item
// @route   DELETE /api/menus/:id
// @access  Private/Admin
const deleteMenu = async (req, res, next) => {
    try {
        const menu = await Menu.findById(req.params.id);
        if (menu) {
            await menu.deleteOne();
            res.json({ message: 'Menu removed' });
        } else {
            res.status(404);
            throw new Error('Menu not found');
        }
    } catch (error) {
        next(error);
    }
};

export { getMenus, createMenu, updateMenu, deleteMenu };
