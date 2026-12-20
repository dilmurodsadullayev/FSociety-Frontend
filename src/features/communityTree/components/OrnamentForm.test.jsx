
import React from "react";
import "@testing-library/jest-dom";

import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import OrnamentForm, {
  ORNAMENT_OPTIONS,
  getOrnamentInfo,
} from "./OrnamentForm";

describe(
  "Community Tree OrnamentForm",
  () => {
    test(
      "eight ornament choices are registered",
      () => {
        expect(
          ORNAMENT_OPTIONS
        ).toHaveLength(8);

        expect(
          getOrnamentInfo(
            "candy_cane"
          ).label
        ).toBe(
          "Bayram xo‘rozqandi"
        );

        expect(
          getOrnamentInfo(
            "invalid"
          ).value
        ).toBe(
          "red_bauble"
        );
      }
    );

    test(
      "candy cane is enabled by default",
      () => {
        render(
          <OrnamentForm
            onSubmit={jest.fn()}
          />
        );

        expect(
          screen.getByRole(
            "radio",
            {
              name: "Bayram xo‘rozqandi",
            }
          )
        ).toBeEnabled();

        expect(
          screen.getByRole(
            "radio",
            {
              name: "Qizil sharcha",
            }
          )
        ).toBeChecked();
      }
    );

    test("candy cane can be disabled explicitly", () => {
      render(<OrnamentForm enableCandyCane={false} onSubmit={jest.fn()} />);

      expect(
        screen.getByRole("radio", { name: "Bayram xo‘rozqandi" })
      ).toBeDisabled();

      expect(
        screen.getByRole("radio", { name: "Qizil sharcha" })
      ).toBeChecked();
    });

    test(
      "candy cane can be enabled",
      () => {
        render(
          <OrnamentForm
            enableCandyCane
            onSubmit={jest.fn()}
          />
        );

        const candy =
          screen.getByRole(
            "radio",
            {
              name: "Bayram xo‘rozqandi",
            }
          );

        expect(
          candy
        ).toBeEnabled();

        fireEvent.click(candy);

        expect(
          candy
        ).toBeChecked();
      }
    );

    test(
      "private wish is sent with correct fields",
      async () => {
        const onSubmit =
          jest.fn().mockResolvedValue(
            undefined
          );

        render(
          <OrnamentForm
            onSubmit={onSubmit}
          />
        );

        fireEvent.click(
          screen.getByRole(
            "radio",
            {
              name: "Qor parchasi",
            }
          )
        );

        fireEvent.change(
          screen.getByLabelText(
            "2. 2027-yil uchun tilagingiz"
          ),
          {
            target: {
              value:
                "  Mening maxfiy orzum  ",
            },
          }
        );

        fireEvent.click(
          screen.getByRole(
            "checkbox",
            {
              name: /Tilagimni hamma o‘qiy olsin/i,
            }
          )
        );

        fireEvent.click(
          screen.getByRole(
            "button",
            {
              name: "Archaga bezak osish",
            }
          )
        );

        await waitFor(() => {
          expect(
            onSubmit
          ).toHaveBeenCalledWith({
            ornament_type:
              "snowflake",

            wish:
              "Mening maxfiy orzum",

            is_public:
              false,
          });
        });
      }
    );

    test(
      "existing private ornament loads for editing",
      () => {
        render(
          <OrnamentForm
            mine={{
              id: 51,
              ornament_type: "heart",
              wish: "Yaxshi yil",
              is_public: false,
            }}
            onSubmit={jest.fn()}
          />
        );

        expect(
          screen.getByRole(
            "radio",
            {
              name: "Yurakcha",
            }
          )
        ).toBeChecked();

        expect(
          screen.getByLabelText(
            "2. 2027-yil uchun tilagingiz"
          )
        ).toHaveValue(
          "Yaxshi yil"
        );

        expect(
          screen.getByRole(
            "checkbox",
            {
              name: /Tilagimni hamma o‘qiy olsin/i,
            }
          )
        ).not.toBeChecked();

        expect(
          screen.getByRole(
            "button",
            {
              name: "O‘zgarishlarni saqlash",
            }
          )
        ).toBeEnabled();
      }
    );

    test(
      "empty wish cannot be submitted",
      () => {
        const onSubmit =
          jest.fn();

        render(
          <OrnamentForm
            onSubmit={onSubmit}
          />
        );

        expect(
          screen.getByRole(
            "button",
            {
              name: "Archaga bezak osish",
            }
          )
        ).toBeDisabled();

        expect(
          onSubmit
        ).not.toHaveBeenCalled();
      }
    );

    test(
      "API failure is displayed",
      async () => {
        const onSubmit =
          jest.fn().mockRejectedValue({
            response: {
              data: {
                ornament_type: [
                  "Ushbu bezak turi ruxsat etilmagan.",
                ],
              },
            },
          });

        render(
          <OrnamentForm
            onSubmit={onSubmit}
          />
        );

        fireEvent.change(
          screen.getByLabelText(
            "2. 2027-yil uchun tilagingiz"
          ),
          {
            target: {
              value:
                "2027 yaxshi yil bo‘lsin",
            },
          }
        );

        fireEvent.click(
          screen.getByRole(
            "button",
            {
              name: "Archaga bezak osish",
            }
          )
        );

        expect(
          await screen.findByRole(
            "alert"
          )
        ).toHaveTextContent(
          "Ushbu bezak turi ruxsat etilmagan."
        );
      }
    );
  }
);
