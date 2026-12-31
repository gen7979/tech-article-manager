import { fireEvent, render, screen } from '@testing-library/react';
import App from './App.tsx';

describe('App', () => {
  it('ボタンを押すと数字が1増える', () => {
    render(<App />);

    // 1. ボタンを探して、変数 button に入れる
    const button = screen.getByRole('button');
    // 2. 文字が「Count is 0」であることを確かめる
    expect(button.textContent).toBe('Count is 0');
    // 3. ボタンを押す
    fireEvent.click(button);
    // 4. 文字が「Count is 1」であることを確かめる
    expect(button.textContent).toBe('Count is 1');
  });
});
