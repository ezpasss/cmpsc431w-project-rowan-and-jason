import express from "express";
import { Person, Picture } from "../types";
import cors from "cors";
import bodyParser from "body-parser";
import crypto from "crypto";
import { hash, verify } from "argon2";
import "dotenv/config";
import pg from "pg";

const { Client } = pg;

const dateify = (date: Date) => date.toISOString().split("T")[0];

async function main() {
  const client = new Client({
    connectionString: process.env.DB_CONN_STR,
    ssl: true,
  });

  await client.connect();

  const app = express();
  const port = process.env.PORT || 3929;

  // middleware
  app.use(cors());
  app.use(bodyParser.json());

  const QUERY = `
select picture.picture_id, date_taken, date_posted,picture.description, picture.price, 
photographer.f_name as pf_name, photographer.l_name as pl_name, photographer.email as pemail, photographer.biography as pbiography, 
editor.editor_id as eid, editor.f_name as ef_name, editor.l_name as el_name, editor.email as eemail, editor.biography as ebiography,
equipment.sku_num as sku_num, model, brand, equipment.price as eprice, equipment.category_id
FROM  picture
       JOIN photographer
         ON picture.photographer_id = photographer.photographer_id
       left JOIN edited_by
              ON picture.picture_id = edited_by.picture_id
       left JOIN editor
         ON editor.editor_id = edited_by.editor_id
       left JOIN taken_w_cat
         ON picture.picture_id = taken_w_cat.picture_id
       left JOIN equipment
         ON equipment.sku_num = taken_w_cat.sku_num
       left Join supplies on supplies.sku_num=equipment.sku_num
       left Join supplier on supplier.supplier_id=supplies.supplier_id`;

  app.get("/pictures/all", async (req, res) => {
    const fromDB = await client.query<{
      picture_id: number;
      date_taken: Date;
      date_posted: Date;
      description: string;
      price: number;
      pf_name: string;
      pl_name: string;
      pbiography: string;
      pemail: string;
      category_id?: string;
      sku_num?: string;
      supplier_id?: number;
      company_name?: string;
      unit_price?: number;
      eid?: number;
      ef_name?: string;
      el_name?: string;
      eemail?: string;
      ebiography?: string;
      model?: string;
      brand?: string;
    }>(QUERY);

    const pics: Record<
      string,
      {
        picture: Picture;
        // [Category]: [supplier_id]: [sku_num]: Equipment
        equipment: Record<
          string,
          Record<
            number,
            Record<
              string,
              { name: string; price: number; model: string; brand: string }
            >
          >
        >;
        editors: Record<number, Person>;
      }
    > = {};

    // (picid, ..., SKU, EditorId)

    for (const {
      picture_id,
      date_taken,
      date_posted,
      description,
      price,
      pf_name,
      pl_name,
      pbiography,
      pemail,
      category_id,
      supplier_id,
      company_name,
      sku_num,
      unit_price,
      eid,
      ebiography,
      eemail,
      ef_name,
      el_name,
      model,
      brand,
    } of fromDB.rows) {
      const editor = {
        avatar: "/placeholder.svg?height=40&width=40",
        description: ebiography,
        email: eemail,
        name: ef_name + " " + el_name,
      };
      const equipment_item_with_vendor = {
        name: company_name,
        price: unit_price,
        model,
        brand,
      };

      if (!(picture_id in pics)) {
        const pic = {
          picture: {
            dateTaken: date_taken ? dateify(date_taken) : "",
            datePosted: date_posted ? dateify(date_posted) : "",
            description,
            price,
            photographer: {
              name: pf_name + " " + pl_name,
              avatar: "/placeholder.svg?height=40&width=40",
              description: pbiography,
              email: pemail,
            },
            editors: [],
            equipment: [],
            id: picture_id,
            src: "/placeholder.svg?height=400&width=400",
          },
          equipment: {},
          editors: {},
        } as (typeof pics)[number];

        if (category_id && supplier_id && sku_num) {
          pic.equipment[category_id] = {};
          pic.equipment[category_id][supplier_id] = {};
          (pic as any).equipment[category_id][supplier_id][sku_num] =
            equipment_item_with_vendor;
        }
        if (eid) {
          (pic as any)[eid] = editor;
        }

        pics[picture_id] = pic;
      } else {
        const pic = pics[picture_id];

        if (category_id && supplier_id && sku_num) {
          pic.equipment[category_id] = {};
          pic.equipment[category_id][supplier_id] = {};
          (pic as any).equipment[category_id][supplier_id][sku_num] =
            equipment_item_with_vendor;
        }

        if (eid) {
          (pic as any).editors[eid] = editor;
        }
      }
    }

    const pictures: Picture[] = [];
    for (const pic of Object.values(pics)) {
      const { picture } = pic;
      for (const [category, items_of_category] of Object.entries(
        pic.equipment
      )) {
        const items = [];
        for (const [, items_of_supplier] of Object.entries(items_of_category)) {
          const vendorsItems = [];
          let itemName = "";
          for (const [, { name, price, model, brand }] of Object.entries(
            items_of_supplier
          )) {
            itemName = model + " " + brand;
            vendorsItems.push({ name, price });
          }

          items.push({ name: itemName, vendors: vendorsItems });
        }

        picture.equipment.push({
          type: category,
          items,
        });
      }

      for (const editor of Object.values(pic.editors)) {
        picture.editors.push(editor);
      }

      pictures.push(picture);
    }

    res.json(pictures);
  });

  let tokens: { token: string; timestamp: number; isAdmin: boolean }[] = [];

  // Function to generate a random string of 20 characters
  const generateToken = () => {
    return crypto.randomBytes(20).toString("hex").slice(0, 20);
  };

  // Function to clear tokens older than 1 hour
  const clearOldTokens = () => {
    const oneHourAgo = Date.now() - 3600000;
    tokens = tokens.filter((token) => token.timestamp > oneHourAgo);
  };

  // Set interval to clear old tokens every minute
  setInterval(clearOldTokens, 60000);

  app.post("/");

  function checkToken(
    niceEndpointName: string,
    token: string,
    res: any
  ): boolean {
    if (
      tokens.find(
        (x) => x.token === token && (Date.now() - x.timestamp) / 1000 < 60 * 60
      )?.isAdmin !== true
    ) {
      res.status(401).json({
        message: `Failed to access ${niceEndpointName}: you aren't logged in as an admin (or your token expired).`,
        status: "error",
      });
      console.log(`${niceEndpointName} endpoint failed token check!`);
      return false;
    }
    return true;
  }

  app.post("/pictures/unaccredited", async (req, res) => {
    // SELECT distinct picture_id FROM Picture EXCEPT Select picture_id FROM edited_by ORDER BY picture_id asc;
    const { token } = req.body;

    // require authorization for this endpoint
    if (!checkToken("unaccredited pictures", token, res)) {
      return;
    }

    const { rows } = await client.query(
      `SELECT distinct picture_id FROM Picture EXCEPT Select picture_id FROM edited_by ORDER BY picture_id ASC`
    );

    res.json({ pictures: rows });
  });

  app.post("/orders/delete", async (req, res) => {
    const { token, orderId } = req.body;

    // require authorization for this endpoint
    if (!checkToken("delete order", token, res)) return;

    try {
      await client.query("BEGIN");
      await client.query(`DELETE FROM Orders WHERE order_id=$1`, [orderId]);
      await client.query(`DELETE FROM equip_order WHERE order_id=$1`, [
        orderId,
      ]);
      await client.query(`DELETE FROM picture_order WHERE order_id=$1`, [
        orderId,
      ]);

      await client.query("COMMIT");
      res.json({ message: "Successfully deleted!", status: "success" });
    } catch (e) {
      await client.query("ROLLBACK");
      console.log(e);
      res.status(401).json({
        message: "Failed to delete order: " + String(e),
        status: "error",
      });
    }
  });

  app.get("/dailypicturedata", async (req, res) => {
    const text = `SELECT 
              CASE EXTRACT(DOW FROM date_posted)
                  WHEN 0 THEN 'Sunday'
                  WHEN 1 THEN 'Monday'
                  WHEN 2 THEN 'Tuesday'
                  WHEN 3 THEN 'Wednesday'
                  WHEN 4 THEN 'Thursday'
                  WHEN 5 THEN 'Friday'
                  WHEN 6 THEN 'Saturday'
              END AS day_of_week,
              COUNT(*) AS total_pictures
          FROM picture
          WHERE date_posted IS NOT NULL
          GROUP BY EXTRACT(DOW FROM date_posted)
          ORDER BY EXTRACT(DOW FROM date_posted);`;

    const { rows } = await client.query(text);

    res.json(rows);
  });

  app.post("/totalsalesinlast10days", async (req, res) => {
    const { token } = req.body;

    // require authorization for this endpoint
    if (!checkToken("total sales in last 10 days", token, res)) return;

    const text = `SELECT sum(k.total_price) AS total_price, orders.date_ordered FROM orders JOIN ( SELECT sum(equip_order.quantity * equipment.price) AS total_price, equip_order.order_id AS order_id FROM equip_order JOIN equipment ON equip_order.sku_num = equipment.sku_num GROUP BY order_id UNION SELECT sum(picture_order.quantity * picture.price) AS total_price, picture_order.order_id AS order_id FROM picture_order JOIN picture ON picture_order.picture_id = picture.picture_id GROUP BY order_id) AS K ON orders.order_id = k.order_id group by orders.date_ordered order by orders.date_ordered desc LIMIT 10;`;

    const { rows } = await client.query(text);

    res.json(
      rows.map((x) => {
        return {
          date_ordered: dateify(x.date_ordered),
          total_price: x.total_price,
        };
      })
    );
  });

  app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    const text =
      "SELECT password_hash, is_admin FROM auth WHERE user_id = (SELECT user_id FROM users WHERE email = $1)";

    const result = await client.query(text, ["" + email]);

    if (
      result.rowCount === 1 &&
      (await verify(result.rows[0].password_hash, password))
    ) {
      const token = generateToken();
      tokens.push({
        token,
        timestamp: Date.now(),
        isAdmin: result.rows[0].is_admin,
      });
      res.json({
        token,
        message:
          "Logged in" +
          (result.rows[0].is_admin ? " (as admin)" : " (as user)"),
      });
    } else {
      res.status(401).json({ error: "Invalid login" });
    }
  });

  app.post("/user/signup", async (req, resp) => {
    const { firstName, lastName, email, password, token } = req.body;

    // require authorization for this endpoint
    if (!checkToken("signup user", token, resp)) return;

    try {
      await client.query("BEGIN");
      const res = await client.query(
        `INSERT INTO users (user_id, f_name, l_name, email, date_joined)
        VALUES (
          (SELECT 'U' || CAST(MAX(CAST(SUBSTR(user_id, 2) AS INTEGER)) + 1 AS TEXT) FROM users),
          $1, $2, $3, CURRENT_DATE
          ) RETURNING user_id;`,
        [firstName, lastName, email]
      );

      const hashedPassword = await hash("" + password);

      await client.query(
        "INSERT INTO auth(user_id, password_hash, is_admin) VALUES ($1, $2, $3)",
        [res.rows[0].user_id, hashedPassword, false]
      );
      await client.query("COMMIT");
      resp.json({ message: "Successfully inserted!" });
    } catch (e) {
      await client.query("ROLLBACK");
      console.log(e);
      resp.status(401).json({ message: "Failed to signup user: " + String(e) });
    }
  });

  app.post("/dashboard/tot_user", async (req, res) => {
    const tot = await client.query(`Select count(*) as user_count from users`);
    res.json({ userCount: tot.rows[0].user_count });
  });

  app.post("/dashboard/tot_rev", async (req, res) => {
    const tot = await client.query(
      `Select sum (total_price) as tot_rev from (SELECT sum(k.total_price) AS total_price, orders.date_ordered FROM orders JOIN 
      (SELECT sum(equip_order.quantity * equipment.price) AS total_price, equip_order.order_id AS order_id FROM equip_order 
      JOIN equipment ON equip_order.sku_num = equipment.sku_num GROUP BY order_id UNION SELECT sum(picture_order.quantity * picture.price) 
      AS total_price, picture_order.order_id AS order_id FROM picture_order JOIN picture ON picture_order.picture_id = picture.picture_id GROUP BY order_id) 
      AS K ON orders.order_id = k.order_id group by orders.date_ordered)`
    );
    res.json({ tot_rev: tot.rows[0].tot_rev });
  });

  app.post("/dashboard/avg_order", async (req, res) => {
    const tot = await client.query(
      `Select sum (total_price)/(select count(*) from orders) as avg_order from (SELECT sum(k.total_price) AS total_price, orders.date_ordered FROM orders JOIN 
      (SELECT sum(equip_order.quantity * equipment.price) AS total_price, equip_order.order_id AS order_id FROM equip_order 
      JOIN equipment ON equip_order.sku_num = equipment.sku_num GROUP BY order_id UNION SELECT sum(picture_order.quantity * picture.price) 
      AS total_price, picture_order.order_id AS order_id FROM picture_order JOIN picture ON picture_order.picture_id = picture.picture_id GROUP BY order_id) 
      AS K ON orders.order_id = k.order_id group by orders.date_ordered)`
    );
    res.json({ avg_order: tot.rows[0].avg_order });
  });

  app.post("/dashboard/pic_rev_percent", async (req, res) => {
    const tot = await client.query(
      `select Sum(picture_order.quantity*picture.price)/(Select sum (total_price) as tot_rev from (SELECT sum(k.total_price) AS total_price, orders.date_ordered 
      FROM orders JOIN (SELECT sum(equip_order.quantity * equipment.price) AS total_price, equip_order.order_id AS order_id FROM equip_order 
      JOIN equipment ON equip_order.sku_num = equipment.sku_num GROUP BY order_id UNION SELECT sum(picture_order.quantity * picture.price) 
      AS total_price, picture_order.order_id AS order_id FROM picture_order JOIN picture ON picture_order.picture_id = picture.picture_id GROUP BY order_id) 
      AS K ON orders.order_id = k.order_id group by orders.date_ordered)) as pic_rev_percent 
      from orders join picture_order on orders.order_id=picture_order.order_id join picture on picture.picture_id=picture_order.picture_id`
    );
    res.json({ pic_rev_percent: tot.rows[0].pic_rev_percent });
  });

  app.post("/supplier/delete", async (req, res) => {
    const { token, supplier_id } = req.body;

    // require authorization for this endpoint
    if (!checkToken("delete supplier", token, res)) return;

    try {
      await client.query("BEGIN");
      await client.query(`DELETE from supplier where supplier_id=$1`, [
        +supplier_id,
      ]);
      await client.query(`DELETE from supplies where supplier_id=$1`, [
        +supplier_id,
      ]);
      await client.query("COMMIT");
      res.json({ message: "Successfully deleted!", status: "success" });
    } catch (e) {
      await client.query("ROLLBACK");
      console.log(e);
      res.status(401).json({
        message: "Failed to delete supplier: " + String(e),
        status: "error",
      });
    }
  });

  app.post("/user/update_email", async (req, res) => {
    const { token, user_id, email } = req.body;

    // require authorization for this endpoint
    if (!checkToken("update user email", token, res)) return;
    try {
      await client.query("UPDATE users SET email = $2 where user_id=$1", [
        user_id,
        email,
      ]);
      res.json({ message: "Successfully Updated!", status: "success" });
    } catch (e) {
      console.log(e);
      res.status(401).json({
        message: "Failed to Update User: " + String(e),
        status: "error",
      });
    }
  });

  app.post("/orders/order_tots", async (req, res) => {
    const { token } = req.body;

    // require authorization for this endpoint
    if (!checkToken("order totals", token, res)) {
      return;
    }

    const { rows } = await client.query(
      `select orders.order_id,email, sum(total_price) as total_price 
      FROM orders JOIN (
      SELECT sum(equip_order.quantity * equipment.price) AS total_price, equip_order.order_id AS order_id 
        FROM equip_order JOIN equipment ON equip_order.sku_num = equipment.sku_num GROUP BY order_id 
        UNION 
        SELECT sum(picture_order.quantity * picture.price) AS total_price, picture_order.order_id AS order_id 
        FROM picture_order JOIN picture ON picture_order.picture_id = picture.picture_id GROUP BY order_id
      ) AS K ON orders.order_id = k.order_id join users on orders.user_id=users.user_id group by orders.order_id,email order by total_price DESC Limit 10`
    );

    res.json({ orders: rows });
  });

  app.post("/photographers/pictures", async (req, res) => {
    const { token, photographer_id } = req.body;

    // require authorization for this endpoint
    if (!checkToken("photographers pictures", token, res)) {
      return;
    }

    try {
      const { rows } = await client.query(
        `select description, price from picture join photographer on picture.photographer_id=photographer.photographer_id where picture.photographer_id=$1`,
        [photographer_id]
      );
      res.json({ pictures: rows, status: "success" });
    } catch (e) {
      console.log(e);
      res.status(401).json({
        message: "Failed to find Pictures" + String(e),
        status: "error",
      });
    }
  });

  app.post("/isadmin", async (req, res) => {
    const { token } = req.body;

    res.json({
      isAdmin:
        tokens.find(
          (x) =>
            x.token === token && (Date.now() - x.timestamp) / 1000 < 60 * 60
        )?.isAdmin === true,
    });
  });

  // Start the server
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

main();
