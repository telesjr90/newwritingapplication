import { render, screen } from '@testing-library/react';
import React from 'react';
import { Layout } from '../Layout';

describe('Layout', () => {
  it('renders children correctly', () => {
    render(
      <Layout>
        <div>Main content</div>
      </Layout>
    );
    expect(screen.getByText('Main content')).toBeInTheDocument();
  });

  it('renders header when provided', () => {
    render(
      <Layout header={<div>Header content</div>}>
        <div>Main content</div>
      </Layout>
    );
    expect(screen.getByText('Header content')).toBeInTheDocument();
  });

  it('renders footer when provided', () => {
    render(
      <Layout footer={<div>Footer content</div>}>
        <div>Main content</div>
      </Layout>
    );
    expect(screen.getByText('Footer content')).toBeInTheDocument();
  });

  it('renders sidebar when provided', () => {
    render(
      <Layout sidebar={<div>Sidebar content</div>}>
        <div>Main content</div>
      </Layout>
    );
    expect(screen.getByText('Sidebar content')).toBeInTheDocument();
  });

  it('applies correct max width styles', () => {
    const { rerender } = render(
      <Layout maxWidth="sm">
        <div>Content</div>
      </Layout>
    );
    expect(screen.getByText('Content').parentElement).toHaveClass(
      'max-w-screen-sm'
    );

    rerender(
      <Layout maxWidth="md">
        <div>Content</div>
      </Layout>
    );
    expect(screen.getByText('Content').parentElement).toHaveClass(
      'max-w-screen-md'
    );

    rerender(
      <Layout maxWidth="lg">
        <div>Content</div>
      </Layout>
    );
    expect(screen.getByText('Content').parentElement).toHaveClass(
      'max-w-screen-lg'
    );

    rerender(
      <Layout maxWidth="xl">
        <div>Content</div>
      </Layout>
    );
    expect(screen.getByText('Content').parentElement).toHaveClass(
      'max-w-screen-xl'
    );

    rerender(
      <Layout maxWidth="2xl">
        <div>Content</div>
      </Layout>
    );
    expect(screen.getByText('Content').parentElement).toHaveClass(
      'max-w-screen-2xl'
    );

    rerender(
      <Layout maxWidth="full">
        <div>Content</div>
      </Layout>
    );
    expect(screen.getByText('Content').parentElement).toHaveClass('max-w-full');
  });

  it('applies custom className to main content', () => {
    render(
      <Layout className="custom-class">
        <div>Content</div>
      </Layout>
    );
    expect(screen.getByRole('main')).toHaveClass('custom-class');
  });

  it('applies correct test IDs', () => {
    render(
      <Layout
        testId="main-layout"
        header={<div>Header</div>}
        footer={<div>Footer</div>}
        sidebar={<div>Sidebar</div>}
      >
        <div>Content</div>
      </Layout>
    );

    expect(screen.getByTestId('layout-main-layout')).toBeInTheDocument();
    expect(screen.getByTestId('layout-header-main-layout')).toBeInTheDocument();
    expect(screen.getByTestId('layout-footer-main-layout')).toBeInTheDocument();
    expect(
      screen.getByTestId('layout-sidebar-main-layout')
    ).toBeInTheDocument();
    expect(screen.getByTestId('layout-main-main-layout')).toBeInTheDocument();
  });

  it('renders full layout structure correctly', () => {
    render(
      <Layout
        header={<div>Header</div>}
        footer={<div>Footer</div>}
        sidebar={<div>Sidebar</div>}
        maxWidth="lg"
        className="custom-main"
      >
        <div>Main content</div>
      </Layout>
    );

    expect(screen.getByText('Header')).toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
    expect(screen.getByText('Sidebar')).toBeInTheDocument();
    expect(screen.getByText('Main content')).toBeInTheDocument();

    const main = screen.getByRole('main');
    expect(main).toHaveClass('custom-main');
    expect(main.parentElement?.querySelector('aside')).toHaveClass('w-64');
  });
});
