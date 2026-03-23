import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth-guard';
import { loginGuardGuard } from './core/guards/login-guard-guard';
import { permissionGuard } from './core/guards/permission.guard';

export const routes: Routes = [
 // Default redirect
 {
    path:'',
    redirectTo:'auth/login',
    pathMatch: 'full'
 },

  // Auth Routes (Login)

 // Auth Routes (Login)
  {
    path: 'auth',
    loadComponent: () =>
      import('./layouts/auth-layout/auth-layout').then(
        (m) => m.AuthLayout
      ),
    children: [
    //   {
    //     path: 'login',
    //     loadComponent: () =>
    //       import('./features/auth/login/login').then(
    //         (m) => m.Login
    //       )
    //   },

    {
  path: 'login',
  canActivate: [loginGuardGuard],
  loadComponent: () =>
    import('./features/auth/login/login').then(
      (m) => m.Login
    )
},
    {
      path: 'register',           // ← ADD THIS
      loadComponent: () =>
        import('./features/auth/register/register').then(
          (m) => m.Register
        )
    },




      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      }
    ]
  },

   // Admin Routes (Protected)
  {
    path: 'admin',
canActivate: [permissionGuard('dashboard', 'view')],

    loadComponent: () =>
      import('./layouts/admin-layout/admin-layout').then(
        (m) => m.AdminLayout
      ),
     //canActivate: [AuthGuard], // 🔒 Uncomment in Step 8 when guard is ready
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard').then(
            (m) => m.Dashboard
          )
      },
      {
        path: 'products',
        canActivate: [permissionGuard('products', 'view')],
        loadComponent: () =>
          import('./features/products/product-list/product-list').then(
            (m) => m.ProductList
          )
      },
      {
        path: 'products/add',
        canActivate: [permissionGuard('products', 'create')],
        loadComponent: () =>
          import('./features/products/product-add/product-add').then(
            (m) => m.ProductAdd
          )
      },
      {
        path: 'products/edit/:id',
        canActivate: [permissionGuard('products', 'edit')],
        loadComponent: () =>
          import('./features/products/product-edit/product-edit').then(
            (m) => m.ProductEdit
          )
      },
      {
        path: 'products/categories',
        canActivate: [permissionGuard('products', 'view')],
        loadComponent: () =>
          import('./features/products/product-categories/product-categories').then(
            (m) => m.ProductCategories
          )
      },
      {
        path: 'orders',
        canActivate: [permissionGuard('orders', 'view')],
        loadComponent: () =>
          import('./features/orders/order-list/order-list').then(
            (m) => m.OrderList
          )
      },
      {
        path: 'orders/:id',
         canActivate: [permissionGuard('orders', 'view')],
        loadComponent: () =>
          import('./features/orders/order-detail/order-detail').then(
            (m) => m.OrderDetail
          )
      },
      {
        path: 'customers',
        canActivate: [permissionGuard('customers', 'view')],
        loadComponent: () =>
          import('./features/customers/customer-list/customer-list').then(
            (m) => m.CustomerList
          )
      },
      {
        path: 'customers/:id',
        canActivate: [permissionGuard('customers', 'view')],
        loadComponent: () =>
          import('./features/customers/customer-detail/customer-detail').then(
            (m) => m.CustomerDetail
          )
      },
      {
        path: 'reports',
        canActivate: [permissionGuard('reports', 'view')],
        loadComponent: () =>
          import('./features/reports/reports').then(
            (m) => m.Reports
          )
      },
      {
        path: 'settings',
        canActivate: [permissionGuard('settings', 'view')],
        loadComponent: () =>
          import('./features/settings/settings').then(
            (m) => m.Settings
          )
      },

   
    // ✅ ADD THIS
    { path: 'tracking',
      canActivate: [permissionGuard('tracking', 'view')],
      loadComponent: () => import('./features/admin/tracking/tracking').then(m => m.Tracking) },


    // ✅ ADD THIS
{ path: 'master',
  canActivate: [permissionGuard('master', 'view')],
  loadComponent: () => import('./features/admin/master/master').then(m => m.Master) },



  // ✅ Users Management routes
// {
//   path: 'users',
//   canActivate: [permissionGuard('users', 'view')],
//   loadComponent: () =>
//     import('./features').then(m => m.UserList)
// },
// {
//   path: 'users/add',
//   canActivate: [permissionGuard('users', 'create')],
//   loadComponent: () =>
//     import('./features/users/user-form/user-form').then(m => m.UserForm)
// },
// {
//   path: 'users/edit/:id',
//   canActivate: [permissionGuard('users', 'edit')],
//   loadComponent: () =>
//     import('./features/users/user-form/user-form').then(m => m.UserForm)
// },









      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  },



// Website Routes (Customer Facing)
 {
    path: '',
    loadComponent: () =>
      import('./layouts/website-layout/website-layout')
        .then(m => m.WebsiteLayout),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/website/home')
            .then(m => m.Home)
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./features/website/product-listing')
            .then(m => m.ProductListing)
      },
      {
        path: 'products/:id',
        loadComponent: () =>
          import('./features/website/product-detail')
            .then(m => m.ProductDetail)
      },
      {
        path: 'cart',
        loadComponent: () =>
          import('./features/website/cart')
            .then(m => m.Cart)
      },
      {
        path: 'checkout',
        loadComponent: () =>
          import('./features/website/checkout')
            .then(m => m.Checkout)
      }
    ]
  }
,

  {
  path: 'track/:orderId',
  loadComponent: () =>
    import('./features/website/order-tracking/order-tracking').then(
      (m) => m.OrderTracking
    )
},





  // 404 Not Found
  {
    path: '**',
    loadComponent: () =>
      import('./shared/components/not-found/not-found').then(
        (m) => m.NotFound
      )
  }

];





 