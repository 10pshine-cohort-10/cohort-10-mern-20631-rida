import { fireEvent, render, screen } from "@testing-library/react";
import FormInput from "./FormInput.jsx";

describe("FormInput", () => {
  it("connects the label to the input and forwards props", () => {
    render(
      <FormInput
        label="Email"
        id="email"
        type="email"
        placeholder="you@example.com"
      />,
    );
    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveAttribute("placeholder", "you@example.com");
  });

  it("calls onChange when the user types", () => {
    const onChange = jest.fn();
    render(<FormInput label="Name" id="name" value="" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Rida" },
    });
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
