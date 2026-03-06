import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Layout from './Layout';

describe('Layout', () => {
  it('renders branding and nav links', () => {
    render(
      <MemoryRouter>
        <Layout>
          <span>Child content</span>
        </Layout>
      </MemoryRouter>
    );
    expect(screen.getByText('Tiny Inventory')).toBeInTheDocument();
    expect(screen.getByText('Stores')).toBeInTheDocument();
    expect(screen.getByText('Products')).toBeInTheDocument();
    expect(screen.getByText('Child content')).toBeInTheDocument();
  });

  it('highlights Stores when at root', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Layout><div /></Layout>
      </MemoryRouter>
    );
    const storesLink = screen.getByRole('link', { name: 'Stores' });
    expect(storesLink).toHaveClass('bg-blue-500/20');
  });

  it('highlights Products when on products route', () => {
    render(
      <MemoryRouter initialEntries={['/products']}>
        <Layout><div /></Layout>
      </MemoryRouter>
    );
    const productsLink = screen.getByRole('link', { name: 'Products' });
    expect(productsLink).toHaveClass('bg-blue-500/20');
  });
});
