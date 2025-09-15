import React, { useContext } from 'react';
import AppMenuitem from './AppMenuitem';
import { LayoutContext } from './context/layoutcontext';
import { MenuProvider } from './context/menucontext';
import Link from 'next/link';

const AppMenu = () => {
    const { layoutConfig } = useContext(LayoutContext);

    const model = [
        {
            label: 'Home',
            items: [{ label: 'Quản trị', icon: 'pi pi-fw pi-home', to: '/' }]
        },
       
        {
            label: 'Pages',
            icon: 'pi pi-fw pi-briefcase',
            to: '/pages',
            items: [
                {
                    label: 'Giao diện',
                    icon: 'pi pi-fw pi-globe',
                    to: '/trangchu'
                },
                {
                    label: 'Tài khoản',
                    icon: 'pi pi-fw pi-user',
                    items: [
                        {
                            label: 'Login',
                            icon: 'pi pi-fw pi-sign-in',
                            to: '/login'
                        },
                        {
                            label: 'Register',
                            icon: 'pi pi-fw pi-sign-out',
                            to: '/register'
                        }                       
                    ]
                }
            ]
        },
        
            
        //Người dùng
        {
            label: 'Quản lý',
            items: [{ label: 'Người dùng', icon: 'pi pi-fw pi-user', to: '/testxem' }],

            items: [
                { label: 'Người dùng', icon: 'pi pi-fw pi-id-card', to: '/taikhoan' },
                { label: 'Xe ô tô', icon: 'pi pi-fw pi-car', to: '/daily' },
            ]
        },
        {
            label: 'Kiểm duyệt bản tin',

            items: [
                { label: 'Kiểm duyệt', icon: 'pi pi-fw pi-check', to: '/duyettin' }
            ]
        },
        
    ];

    return (
        <MenuProvider>
            <ul className="layout-menu">
                {model.map((item, i) => {
                    return !item.seperator ? <AppMenuitem item={item} root={true} index={i} key={item.label} /> : <li className="menu-separator"></li>;
                })}

                <Link href="" target="_blank" style={{ cursor: 'pointer' }}>
                    <img alt="Prime Blocks" className="w-full mt-3" src={`/layout/images/qc.jpg`} />
                </Link>
            </ul>
        </MenuProvider>
    );
};

export default AppMenu;
